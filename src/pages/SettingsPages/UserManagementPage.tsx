import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Users, AlertCircle, CheckCircle, RefreshCw, Trash2 } from 'lucide-react';
import { useAuth } from '../../context';
import * as UserService from '../../services/userService';
import type { UserResponseDto, UserRequestDto } from '../../types/user';
import UserCreateModal from '../../modals/user/UserCreateModal';

const makeUserCode = () => `USR_${Math.floor(Date.now() / 1000)}`;

const UserManagementPage: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';
  const currentUserId = user?.id || user?.userId || '';

  const [users, setUsers] = useState<UserResponseDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const usersRes = await UserService.getAllUsers();

      if (!usersRes.ok) throw new Error(usersRes.message || 'Kullanıcılar yüklenemedi.');

      setUsers(usersRes.data);
    } catch (e) {
      showNotification('error', (e as Error)?.message || 'Veriler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const sortedUsers = useMemo(() => {
    const list = [...users];
    // Admin'i en üste alalım
    list.sort((a, b) => {
      const aIsAdmin = a.userUsername?.toLowerCase() === 'admin';
      const bIsAdmin = b.userUsername?.toLowerCase() === 'admin';
      if (aIsAdmin && !bIsAdmin) return -1;
      if (!aIsAdmin && bIsAdmin) return 1;
      return (a.userName || '').localeCompare(b.userName || '', 'tr');
    });
    return list;
  }, [users]);

  const canDeleteUser = (u: UserResponseDto) => {
    if (!u?.userId) return false;
    // Kendi hesabını silme
    if (currentUserId && u.userId === currentUserId) return false;
    // Varsayılan admin silinmesin
    if (u.userUsername?.toLowerCase() === 'admin') return false;
    return true;
  };

  const handleDeleteUser = async (u: UserResponseDto) => {
    if (!u?.userId) return;
    if (!canDeleteUser(u)) {
      showNotification('error', 'Bu kullanıcı silinemez.');
      return;
    }

    const ok = window.confirm(
      `${u.userName} ${u.userSurname} (${u.userUsername}) kullanıcısını silmek istiyor musunuz?\n\nBu işlem geri alınamaz.`
    );
    if (!ok) return;

    setDeletingId(u.userId);
    try {
      const res = await UserService.deleteUser(u.userId);
      if (!res.ok) throw new Error(res.message || 'Kullanıcı silinemedi.');
      showNotification('success', 'Kullanıcı silindi.');
      await fetchAll();
    } catch (e) {
      showNotification('error', (e as Error)?.message || 'Kullanıcı silinemedi.');
    } finally {
      setDeletingId(null);
    }
  };

  const validate = (data: UserRequestDto) => {
    const errs: Record<string, string> = {};
    if (!data.userName?.trim()) errs.userName = 'Ad zorunlu';
    if (!data.userSurname?.trim()) errs.userSurname = 'Soyad zorunlu';
    if (!data.userCode?.trim()) errs.userCode = 'Kullanıcı kodu zorunlu';
    if (!data.userUsername?.trim()) errs.userUsername = 'E-posta/username zorunlu';
    if (!data.companyId?.trim()) errs.global = 'CompanyId bulunamadı (login bilgisi).';
    if (!data.branchId?.trim()) errs.global = 'BranchId bulunamadı (login bilgisi).';
    return errs;
  };

  const handleOpenModal = () => {
    setFormErrors({});
    setModalOpen(true);
  };

  const handleCreateUser = async (formData: UserRequestDto, isActive: boolean) => {
    setFormErrors({});

    const payload: UserRequestDto = {
      ...formData,
      companyId,
      branchId,
      userCode: formData.userCode?.trim() || makeUserCode(),
      // Backend geçici şifre üretip mail atıyor; password göndermeye gerek yok
    };

    const errs = validate(payload);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setCreating(true);
    try {
      const res = await UserService.createUser(payload);
      if (!res.ok) throw new Error(res.message || 'Kullanıcı oluşturulamadı.');

      if (isActive === false) {
        // Backend createUser default aktif oluşturuyor; istenirse hemen pasife çek
        await UserService.updateUserStatus(res.data.userId, false);
      }

      showNotification('success', 'Kullanıcı oluşturuldu. Mail ayarları varsa şifre e-posta ile gönderildi.');
      setModalOpen(false);
      await fetchAll();
    } catch (e) {
      setFormErrors({ global: (e as Error)?.message || 'Kullanıcı oluşturulamadı.' });
      showNotification('error', (e as Error)?.message || 'Kullanıcı oluşturulamadı.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div
            className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
              notification.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              )}
              <span
                className={`text-xs font-medium ${
                  notification.type === 'success' ? 'text-green-800' : 'text-red-800'
                }`}
              >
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
                <Users className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Kullanıcı Yönetimi</h1>
                <p className="text-sm text-gray-600 mt-0.5">
                  Bu şube/şirket kullanıcılarını yönetin, yeni kullanıcı ekleyin
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchAll}
                className="inline-flex items-center px-3 py-2 rounded-md text-xs font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <button
                onClick={handleOpenModal}
                className="inline-flex items-center px-3 py-2 rounded-md text-xs font-medium bg-slate-600 text-white hover:bg-slate-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Kullanıcı Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Ad Soyad</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Username</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Kod</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Aktif</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Şifre</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-center text-sm text-gray-500" colSpan={6}>
                      Kullanıcı bulunamadı.
                    </td>
                  </tr>
                ) : (
                  sortedUsers.map(u => (
                    <tr key={u.userId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {u.userName} {u.userSurname}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{u.userUsername}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{u.userCode}</td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            u.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {u.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {u.mustChangePassword ? (
                          <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
                            İlk girişte değiştir
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-right">
                        <button
                          onClick={() => handleDeleteUser(u)}
                          disabled={!canDeleteUser(u) || deletingId === u.userId}
                          className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                            !canDeleteUser(u)
                              ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                              : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                          } ${deletingId === u.userId ? 'opacity-60' : ''}`}
                          title={
                            u.userUsername?.toLowerCase() === 'admin'
                              ? 'Admin silinemez'
                              : currentUserId && u.userId === currentUserId
                              ? 'Kendi hesabınızı silemezsiniz'
                              : 'Sil'
                          }
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          {deletingId === u.userId ? 'Siliniyor...' : 'Sil'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <UserCreateModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleCreateUser}
          loading={creating}
          errors={formErrors}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default UserManagementPage;








