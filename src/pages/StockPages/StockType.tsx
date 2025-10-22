import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2, Package,
  Building2, Download, AlertCircle, CheckCircle, 
  X, Save, TrendingUp, RefreshCw
} from 'lucide-react';
import { getAllStockTypes, createStockType, updateStockType, deleteStockType } from '../../services/stockTypeService';
import { getAllCompanyCards } from '../../services/companyService';
import { getAllBranches } from '../../services/branchService';
import { getAllSubMenus } from '../../services/subMenuService';
import { getMainMenusByCompanyId } from '../../services/mainMenuService';
import { StockTypeRequestDto, StockTypeResponseDto } from '../../types/stockType';
import { CompanyCardResponseDto } from '../../types/company';
import { BranchResponseDto } from '../../types/branch';
import { SubMenuResponseDto } from '../../types/subMenu';
import { MainMenuResponseDto } from '../../types/mainmenu';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const StockType: React.FC = () => {
  const [stockTypes, setStockTypes] = useState<StockTypeResponseDto[]>([]);
  const [filteredStockTypes, setFilteredStockTypes] = useState<StockTypeResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStockType, setEditingStockType] = useState<StockTypeResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  // Dropdown data states
  const [companies, setCompanies] = useState<CompanyCardResponseDto[]>([]);
  const [branches, setBranches] = useState<BranchResponseDto[]>([]);
  const [mainMenus, setMainMenus] = useState<MainMenuResponseDto[]>([]);
  const [subMenus, setSubMenus] = useState<SubMenuResponseDto[]>([]);

  const { user } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  

  const initialFormData: StockTypeRequestDto = {
    stockTypeCode: '',
    stockTypeName: '',
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || ''
  };
  const [formData, setFormData] = useState<StockTypeRequestDto>(initialFormData);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((formData.stockTypeCode || '').trim())) errors.stockTypeCode = 'Stok tipi kodu gereklidir';
    if (!((formData.stockTypeName || '').trim())) errors.stockTypeName = 'Stok tipi adı gereklidir';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const getCompanyName = (companyId: string) => {
    const company = companies.find(c => c.companyId === companyId);
    return company ? company.companyName : companyId;
  };

  const getBranchName = (branchId: string) => {
    const branch = branches.find(b => b.branchId === branchId);
    return branch ? branch.branchName : branchId;
  };

  const getSubMenuName = (subMenuId: string) => {
    const subMenu = subMenus.find(s => s.subMenuId === subMenuId);
    return subMenu ? subMenu.subMenuName : subMenuId;
  };

  const getMainMenuName = (mainMenuId: string) => {
    const mainMenu = mainMenus.find(m => m.menuId === mainMenuId);
    return mainMenu ? mainMenu.menuName : mainMenuId;
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      if (editingStockType) {
        const result = await updateStockType(editingStockType.stockTypeId, formData, user?.companyId, user?.id);
        if (result.ok) {
          setStockTypes(prev => prev.map(s => s.stockTypeId === editingStockType.stockTypeId ? result.data : s));
          showNotification('success', 'Stok tipi güncellendi');
        } else {
          showNotification('error', result.message || 'Güncelleme başarısız');
        }
      } else {
        const result = await createStockType(formData, user?.companyId, user?.id);
        if (result.ok) {
          setStockTypes(prev => [result.data, ...prev]);
          showNotification('success', 'Yeni stok tipi eklendi');
        } else {
          showNotification('error', result.message || 'Oluşturma başarısız');
        }
      }
      
      resetForm();
    } catch (error) {
      console.error('API isteği sırasında hata oluştu:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (stockType: StockTypeResponseDto) => {
    setEditingStockType(stockType);
    setFormData({
      stockTypeCode: stockType.stockTypeCode,
      stockTypeName: stockType.stockTypeName,
      isActive: stockType.isActive,
      companyId: user?.companyId || '',
      branchId: user?.branchId || ''
    });
    
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const stockTypeExists = stockTypes.find(s => s.stockTypeId === id);
    if (!stockTypeExists) {
      showNotification('error', 'Bu stok tipi zaten silinmiş veya bulunamıyor');
      setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
      return;
    }

    if (window.confirm(`"${stockTypeExists.stockTypeName}" stok tipini silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteStockType(id, user?.companyId, user?.id);
        if (result.ok) {
          setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
          showNotification('success', `"${stockTypeExists.stockTypeName}" stok tipi silindi`);
        } else {
          if (result.status === 404) {
            showNotification('error', 'Bu stok tipi zaten silinmiş');
            setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
          } else {
            showNotification('error', result.message || 'Silme işlemi başarısız');
          }
        }
      } catch (error) {
        console.error('Delete API hatası:', error);
        showNotification('error', 'Silme işlemi sırasında hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = useCallback(() => {
    setFormData({
      stockTypeCode: '',
      stockTypeName: '',
      isActive: true,
      companyId: user?.companyId || '',
      branchId: user?.branchId || ''
    });
    setFormErrors({});
    setEditingStockType(null);
    setIsModalOpen(false);
  }, [user]);

  const exportData = () => {
    const csvContent = [
      ['Stok Tipi Kodu', 'Stok Tipi Adı', 'Şirket', 'Şube', 'Ana Menü', 'Alt Menü', 'Durum', 'Oluşturma Tarihi'],
      ...filteredStockTypes.map(s => {
        const subMenu = subMenus.find(sm => sm.subMenuId === s.subMenuId);
        const mainMenuName = subMenu ? getMainMenuName(subMenu.mainMenuId) : '';
        return [
          s.stockTypeCode,
          s.stockTypeName,
          getCompanyName(s.companyId || ''),
          getBranchName(s.branchId || ''),
          mainMenuName,
          getSubMenuName(s.subMenuId || ''),
          s.isActive ? 'Aktif' : 'Pasif',
          s.creationDate ? new Date(s.creationDate).toLocaleDateString('tr-TR') : ''
        ];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_tipleri_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleAddNew = () => {
    setIsModalOpen(true);
  };

  const fetchStockTypes = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log('🔄 Stok tipleri çekiliyor...');
      const result = await getAllStockTypes(user?.companyId);
      
      if (result.ok) {
        console.log('✅ Stok tipleri başarıyla alındı:', result.data.length, 'adet');
        setStockTypes(result.data);
      } else {
        console.error('❌ Stok tipleri alınamadı:', result);
        showNotification('error', result.message || 'Stok tipleri yüklenemedi');
      }
    } catch (error) {
      console.error('💥 Stok tipleri fetch hatası:', error);
      showNotification('error', 'Stok tipleri yüklenirken beklenmeyen hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [showNotification, user?.companyId]);

  const fetchDropdownData = useCallback(async () => {
    try {
      const [companiesData, branchesData, subMenusData] = await Promise.all([
        getAllCompanyCards(),
        getAllBranches(),
        getAllSubMenus(),
      ]);
      if (companiesData.ok) setCompanies(companiesData.data || []);
      if (branchesData.ok) setBranches(branchesData.data || []);
      if (subMenusData.ok) setSubMenus(subMenusData.data || []);
      
      // Load main menus for the current user's company
      if (user?.companyId) {
        const mainMenusData = await getMainMenusByCompanyId(user.companyId);
        if (mainMenusData.ok) setMainMenus(mainMenusData.data || []);
      }
      
    } catch (error) {
      console.error('Dropdown verileri getirilirken hata oluştu:', error);
      showNotification('error', 'Dropdown verileri getirilirken hata oluştu.');
    }
  }, [showNotification, user?.companyId]);

  useEffect(() => {
    fetchStockTypes();
    fetchDropdownData();
  }, [fetchStockTypes, fetchDropdownData]);


  useEffect(() => {
    const filtered = stockTypes.filter(stockType => {
      return (
        (stockType.stockTypeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         stockType.stockTypeCode.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedCompany === '' || stockType.companyId === selectedCompany) &&
        (selectedBranch === '' || stockType.branchId === selectedBranch) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && stockType.isActive) ||
         (selectedStatus === 'INACTIVE' && !stockType.isActive))
      );
    });
    setFilteredStockTypes(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedCompany, selectedBranch, selectedStatus, stockTypes]);

  const totalPages = Math.ceil(filteredStockTypes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredStockTypes.slice(startIndex, endIndex);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 mr-2" />
              )}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Tipleri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok tiplerini yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Tablo
                </button>
              </div>
              <button
                onClick={fetchStockTypes}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                title="Listeyi yenile"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={handleAddNew}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Stok Tipi
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Package className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{stockTypes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {stockTypes.filter(s => s.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {stockTypes.filter(s => !s.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şirket</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(stockTypes.map(s => s.companyId)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Stok tipi ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şirketler</option>
              {companies.map(company => (
                <option key={company.companyId} value={company.companyId}>
                  {company.companyName}
                </option>
              ))}
            </select>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şubeler</option>
              {branches.map(branch => (
                <option key={branch.branchId} value={branch.branchId}>
                  {branch.branchName}
                </option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredStockTypes.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((stockType) => (
              <div key={stockType.stockTypeId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className="p-1 bg-slate-100 rounded border">
                      <Package className="w-3 h-3 text-slate-600" />
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border">
                      {stockType.stockTypeName}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(stockType)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(stockType.stockTypeId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-xs text-gray-500 font-mono mb-1">{stockType.stockTypeCode}</p>
                  <h3 className="font-medium text-gray-900 text-sm leading-tight">{stockType.stockTypeName}</h3>
                </div>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center text-xs text-gray-600">
                    <Building2 className="w-3 h-3 mr-1" />
                    <span>{getCompanyName(stockType.companyId || '')}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span>Şube: {getBranchName(stockType.branchId || '')}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span>Ana Menü: {(() => {
                      const subMenu = subMenus.find(s => s.subMenuId === stockType.subMenuId);
                      return subMenu ? getMainMenuName(subMenu.mainMenuId) : '';
                    })()}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span>Alt Menü: {getSubMenuName(stockType.subMenuId || '')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Durum:</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(stockType.isActive)}`}>
                      {stockType.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 border-t pt-2">
                  <p>{stockType.creationDate ? new Date(stockType.creationDate).toLocaleDateString('tr-TR') : ''}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Tipi Bilgisi
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Şirket & Şube
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ana Menü & Alt Menü
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tarih
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((stockType) => (
                    <tr key={stockType.stockTypeId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-1 bg-slate-100 rounded mr-3">
                            <Package className="w-3 h-3 text-slate-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {stockType.stockTypeCode}
                            </div>
                            <div className="text-xs text-gray-500">
                              {stockType.stockTypeName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="text-xs text-gray-500">{getCompanyName(stockType.companyId || '')}</div>
                          <div className="text-xs text-gray-500">{getBranchName(stockType.branchId || '')}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="text-xs text-gray-500">
                            Ana: {(() => {
                              const subMenu = subMenus.find(s => s.subMenuId === stockType.subMenuId);
                              return subMenu ? getMainMenuName(subMenu.mainMenuId) : '';
                            })()}
                          </div>
                          <div className="text-xs text-gray-500">
                            Alt: {getSubMenuName(stockType.subMenuId || '')}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(stockType.isActive)}`}>
                          {stockType.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-xs text-gray-900">
                          {stockType.creationDate ? new Date(stockType.creationDate).toLocaleDateString('tr-TR') : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(stockType)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(stockType.stockTypeId)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredStockTypes.length)}</span> arası, 
                toplam <span className="font-medium">{filteredStockTypes.length}</span> kayıt
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-xs text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-[100000] flex justify-end bg-black/50 backdrop-blur-sm"
            tabIndex={-1}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="relative w-full max-w-2xl h-full bg-white dark:bg-gray-900 shadow-2xl rounded-l-2xl flex flex-col transition-transform duration-300 ease-in-out animate-slide-in-right border"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingStockType ? 'Stok Tipi Düzenle' : 'Yeni Stok Tipi'}
                  </h3>
                  <button
                    onClick={resetForm}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="px-6 py-6 max-h-[100vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Stock Type Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Package className="w-4 h-4 mr-2" />
                      Temel Bilgiler
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Stok Tipi Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok Tipi Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.stockTypeCode || ''}
                          onChange={(e) => setFormData({...formData, stockTypeCode: e.target.value})}
                          placeholder="STK001"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockTypeCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.stockTypeCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockTypeCode}
                          </div>
                        )}
                      </div>

                      {/* Stok Tipi Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok Tipi Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.stockTypeName || ''}
                          onChange={(e) => setFormData({...formData, stockTypeName: e.target.value})}
                          placeholder="Ürün, Malzeme, Hizmet, vb."
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockTypeName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.stockTypeName && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockTypeName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Menu Selection */}
                  <div className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-950 p-4 rounded-lg border border-gray-300 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                      <Building2 className="w-4 h-4 mr-2 text-gray-500" />
                      Menü Bilgileri
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Durum */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Durum <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.isActive.toString()}
                          onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                        >
                          <option value="true">Aktif</option>
                          <option value="false">Pasif</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isLoading}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-6 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                  >
                    {isLoading && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    <Save className="w-4 h-4 mr-2" />
                    {editingStockType ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredStockTypes.length === 0 && !isLoading && (
          <div className="bg-white rounded border p-8 text-center">
            <div className="text-gray-400 mb-3">
              <Package className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">Stok tipi bulunamadı</h3>
            <p className="text-xs text-gray-600 mb-4">
              {searchTerm || selectedCompany || selectedBranch || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : 'İlk stok tipinizi oluşturun.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              Yeni Stok Tipi
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockType;
