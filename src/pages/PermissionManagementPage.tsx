import React, { useEffect, useState, useCallback } from 'react';
import { User, Shield, CheckCircle, AlertCircle, Save, Plus } from 'lucide-react';
import * as UserService from '../services/userService';
import { MainMenuResponseDto, SubMenuResponseDto } from '../types/menu';
import type { UserResponseDto } from '../types/user';
import { useNavigate } from 'react-router-dom';

const PermissionManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserResponseDto[]>([]);
  const [mainMenus, setMainMenus] = useState<MainMenuResponseDto[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserAuthorizedMenus, setSelectedUserAuthorizedMenus] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // Tüm kullanıcıları ve menüleri fetch et
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const usersRes = await UserService.getAllUsers();
        if (!usersRes.ok) {
          throw new Error(usersRes.message || 'Kullanıcılar yüklenemedi.');
        }
        const usersData = usersRes.data;
        setUsers(usersData);

        const menusResponse = await UserService.getAllMenusWithPermissionCodes();
        if (!menusResponse.ok) {
          throw new Error(menusResponse.message || 'Menüler yüklenemedi.');
        }
        const menusData = menusResponse.data;

        if (Array.isArray(menusData)) {
          setMainMenus(menusData);
        } else {
          console.error("Backend'den gelen menü verisi beklenen formatta değil:", menusResponse);
          setMainMenus([]);
        }

        if (usersData.length > 0) {
          setSelectedUserId(usersData[0].userId);
        }
      } catch (err) {
        setError((err as Error)?.message || 'Veriler yüklenirken bir hata oluştu.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Seçilen kullanıcı değiştiğinde yetkilerini yükle
  useEffect(() => {
    const fetchUserPermissions = async () => {
      if (selectedUserId) {
        setLoading(true);
        setError(null);
        try {
          const userRes = await UserService.getUserById(selectedUserId);
          if (!userRes.ok) {
            throw new Error(userRes.message || 'Kullanıcı yetkileri yüklenemedi.');
          }
          const userData = userRes.data;
          setSelectedUserAuthorizedMenus(new Set(userData.authorizedMenuCodes || []));
        } catch (err) {
          setError((err as Error)?.message || 'Kullanıcı yetkileri yüklenirken bir hata oluştu.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUserPermissions();
  }, [selectedUserId]);

  const handleUserChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedUserId(event.target.value);
  };

  const handleSubMenuPermissionChange = useCallback((subMenuCode: string, isChecked: boolean) => {
    setSelectedUserAuthorizedMenus(prev => {
      const newPermissions = new Set(prev);
      if (isChecked) {
        newPermissions.add(subMenuCode);
      } else {
        newPermissions.delete(subMenuCode);
      }
      return newPermissions;
    });
  }, []);

  const handleSelectAllForMenu = (mainMenu: MainMenuResponseDto) => {
    setSelectedUserAuthorizedMenus(prev => {
      const newPermissions = new Set(prev);
      mainMenu.subMenus?.forEach(subMenu => {
        newPermissions.add(subMenu.subMenuCode);
      });
      return newPermissions;
    });
  };

  const handleDeselectAllForMenu = (mainMenu: MainMenuResponseDto) => {
    setSelectedUserAuthorizedMenus(prev => {
      const newPermissions = new Set(prev);
      mainMenu.subMenus?.forEach(subMenu => {
        newPermissions.delete(subMenu.subMenuCode);
      });
      return newPermissions;
    });
  };

  const handleSavePermissions = async () => {
    if (!selectedUserId) {
      showNotification('error', 'Lütfen yetkileri kaydetmek için bir kullanıcı seçin.');
      return;
    }

    setSaving(true);

    try {
      const permissionCodesArray = Array.from(selectedUserAuthorizedMenus);
      const saveRes = await UserService.updateUserAuthorizedSubMenus(selectedUserId, permissionCodesArray);
      if (!saveRes.ok) {
        throw new Error(saveRes.message || 'Yetkiler kaydedilemedi.');
      }
      showNotification('success', 'Yetkiler başarıyla kaydedildi! (Kullanıcı sayfayı yenileyince / tekrar giriş yapınca menüler güncellenir.)');
    } catch (err) {
      showNotification('error', (err as Error)?.message || 'Yetkiler kaydedilirken bir hata oluştu.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const getSelectedCount = (mainMenu: MainMenuResponseDto): number => {
    if (!mainMenu.subMenus) return 0;
    return mainMenu.subMenus.filter(sub => selectedUserAuthorizedMenus.has(sub.subMenuCode)).length;
  };

  const renderSubMenuItems = (subMenus: SubMenuResponseDto[]) => (
    <div className="space-y-1">
      {subMenus.map(subMenu => (
        <label 
          key={subMenu.subMenuId} 
          className="flex items-center px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer transition-colors"
        >
          <input
            type="checkbox"
            className="w-3.5 h-3.5 text-slate-600 border-gray-300 rounded focus:ring-slate-500 focus:ring-2"
            checked={selectedUserAuthorizedMenus.has(subMenu.subMenuCode)}
            onChange={(e) => handleSubMenuPermissionChange(subMenu.subMenuCode, e.target.checked)}
          />
          <span className="ml-2 text-xs text-gray-700">
            {subMenu.subMenuName}
          </span>
        </label>
      ))}
    </div>
  );

  const renderMainMenuItems = (menus: MainMenuResponseDto[]) => (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {menus.map(mainMenu => {
        const selectedCount = getSelectedCount(mainMenu);
        const totalCount = mainMenu.subMenus?.length || 0;
        
        return (
          <div key={mainMenu.menuId} className="bg-white rounded-lg shadow-sm border border-gray-200">
            {/* Header */}
            <div className="px-3 py-2 border-b border-gray-100 bg-slate-50">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-gray-900">{mainMenu.menuName}</h3>
                <span className="text-xs text-gray-500">
                  {selectedCount}/{totalCount}
                </span>
              </div>
              <div className="flex gap-2 mt-1.5">
                <button
                  onClick={() => handleSelectAllForMenu(mainMenu)}
                  className="text-xs text-slate-600 hover:text-slate-900 font-medium transition-colors"
                >
                  Tümünü Seç
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={() => handleDeselectAllForMenu(mainMenu)}
                  className="text-xs text-gray-500 hover:text-gray-700 font-medium transition-colors"
                >
                  Temizle
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-2">
              {mainMenu.subMenus && mainMenu.subMenus.length > 0 ? (
                renderSubMenuItems(mainMenu.subMenus)
              ) : (
                <p className="text-xs text-gray-400 italic text-center py-3">Alt menü bulunamadı.</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
          <span className="ml-3 text-gray-600">Yükleniyor...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Hata</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const selectedUser = users.find(u => u.userId === selectedUserId);
  const totalSelectedPermissions = selectedUserAuthorizedMenus.size;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              )}
              <span className={`text-xs font-medium ${notification.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Yetki Yönetimi</h1>
                <p className="text-sm text-gray-600 mt-0.5">Kullanıcı menü yetkilerini düzenleyin</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/settings/users')}
              className="inline-flex items-center px-3 py-2 rounded-md text-xs font-medium bg-slate-600 text-white hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Kullanıcı Ekle
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Kullanıcı</p>
              <p className="text-lg font-semibold text-gray-900">{users.length}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Seçili Kullanıcı</p>
              <p className="text-lg font-semibold text-slate-600">
                {selectedUser ? `${selectedUser.userName} ${selectedUser.userSurname}` : '-'}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Verilen Yetki</p>
              <p className="text-lg font-semibold text-green-600">
                {totalSelectedPermissions}
              </p>
            </div>
          </div>
        </div>

        {/* Kullanıcı Seçimi (company + branch kullanıcıları) */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <label htmlFor="user-select" className="block text-sm font-medium text-gray-700 mb-2">
            Kullanıcı Seçimi
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Bu listede sadece giriş yaptığınız şirket/şubeye ait kullanıcılar görünür (personel/employee ile ilgili değildir).
          </p>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              id="user-select"
              className="w-full pl-10 pr-10 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              value={selectedUserId || ''}
              onChange={handleUserChange}
              disabled={users.length === 0 || loading}
            >
              {users.length === 0 ? (
                <option value="">Hiç kullanıcı bulunamadı</option>
              ) : (
                users.map((u) => (
                  <option key={u.userId} value={u.userId}>
                    {u.userName} {u.userSurname} - {u.userUsername} ({u.userCode})
                  </option>
                ))
              )}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700">
              <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        {/* Permissions Grid */}
        {selectedUserId ? (
          <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Menü Yetkileri</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSavePermissions}
                  disabled={saving}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <Save className="w-3 h-3 mr-1" />
                      Yetkileri Kaydet
                    </>
                  )}
                </button>
              </div>
            </div>
            {renderMainMenuItems(mainMenus)}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Kullanıcı Seçilmedi</h3>
            <p className="text-gray-600">
              Lütfen yetkilerini düzenlemek için yukarıdan bir kullanıcı seçin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionManagementPage;
