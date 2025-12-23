import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, Download, CheckCircle, AlertCircle, FileText, Package
} from 'lucide-react';
import StockMainGroupModal from '../../modals/stock/StockMainGroupModal';
import StockSubMainGroupModal from '../../modals/stock/StockSubMainGroupModal';
import { getAllStockMainGroups, createStockMainGroup, updateStockMainGroup, deleteStockMainGroup } from '../../services/stockMainGroupService';
import { getAllStockSubMainGroups, createStockSubMainGroup, updateStockSubMainGroup, deleteStockSubMainGroup } from '../../services/stockSubMainGroupService';
import { StockMainGroupRequestDto, StockMainGroupResponseDto } from '../../types/stockMainGroup';
import { StockSubMainGroupRequestDto, StockSubMainGroupResponseDto } from '../../types/stockSubMainGroup';
import { useAuth } from '../../context';

// TypeScript interfaces
interface FormErrors {
  [key: string]: string;
}

// Ana ve Alt Grup yönetimi için birleşik sayfa
const StockMainSubGroupPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'main' | 'sub'>('main');
  
  // Main Groups State
  const [mainGroups, setMainGroups] = useState<StockMainGroupResponseDto[]>([]);
  const [filteredMainGroups, setFilteredMainGroups] = useState<StockMainGroupResponseDto[]>([]);
  const [isMainModalOpen, setIsMainModalOpen] = useState(false);
  const [editingMainGroup, setEditingMainGroup] = useState<StockMainGroupResponseDto | null>(null);
  
  // Sub Main Groups State
  const [subMainGroups, setSubMainGroups] = useState<StockSubMainGroupResponseDto[]>([]);
  const [filteredSubMainGroups, setFilteredSubMainGroups] = useState<StockSubMainGroupResponseDto[]>([]);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [editingSubMainGroup, setEditingSubMainGroup] = useState<StockSubMainGroupResponseDto | null>(null);
  
  // Common State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedMainGroup, setSelectedMainGroup] = useState(''); // For sub groups filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error'; message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { user } = useAuth();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const getStatusColor = useCallback((isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  }, []);

  // Fetch Main Groups
  const fetchMainGroups = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getAllStockMainGroups(user?.companyId);
      if (result.ok) {
        setMainGroups(result.data);
      } else {
        showNotification('error', result.message || 'Ana gruplar yüklenemedi');
      }
    } catch (error: unknown) {
      console.error('Ana gruplar çekilirken hata oluştu:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Ana gruplar yüklenirken beklenmeyen bir hata oluştu.';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [showNotification, user?.companyId]);

  // Fetch Sub Main Groups
  const fetchSubMainGroups = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getAllStockSubMainGroups(user?.companyId);
      if (result.ok) {
        setSubMainGroups(result.data);
      } else {
        showNotification('error', result.message || 'Alt ana gruplar yüklenemedi');
      }
    } catch (error: unknown) {
      console.error('Alt ana gruplar çekilirken hata oluştu:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Alt ana gruplar yüklenirken beklenmeyen bir hata oluştu.';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [showNotification, user?.companyId]);

  useEffect(() => {
    fetchMainGroups();
    fetchSubMainGroups();
  }, [fetchMainGroups, fetchSubMainGroups]);

  // Main Groups Filtering
  useEffect(() => {
    const filtered = mainGroups.filter(group => {
      return (
        (group.mainGroupName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         group.mainGroupCode?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && group.isActive) ||
         (selectedStatus === 'INACTIVE' && !group.isActive))
      );
    });
    setFilteredMainGroups(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, mainGroups]);

  // Sub Main Groups Filtering
  useEffect(() => {
    const filtered = subMainGroups.filter(group => {
      return (
        (group.subMainGroupName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         group.subMainGroupCode?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && group.isActive) ||
         (selectedStatus === 'INACTIVE' && !group.isActive)) &&
        (selectedMainGroup === '' || group.stockMainGroupId === selectedMainGroup)
      );
    });
    setFilteredSubMainGroups(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, selectedMainGroup, subMainGroups]);

  // Reset filters when changing tabs
  useEffect(() => {
    setSearchTerm('');
    setSelectedStatus('');
    setSelectedMainGroup('');
    setCurrentPage(1);
  }, [activeTab]);

  // Pagination
  const currentItems = activeTab === 'main' 
    ? filteredMainGroups.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : filteredSubMainGroups.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  
  const totalPages = activeTab === 'main' 
    ? Math.ceil(filteredMainGroups.length / itemsPerPage)
    : Math.ceil(filteredSubMainGroups.length / itemsPerPage);

  const getMainGroupName = (mainGroupId: string) => {
    const mainGroup = mainGroups.find(mg => mg.mainGroupId === mainGroupId);
    return mainGroup ? mainGroup.mainGroupName : mainGroupId;
  };


  // Main Group Handlers
  const handleMainEdit = (mainGroup: StockMainGroupResponseDto) => {
    setEditingMainGroup(mainGroup);
    setFormErrors({});
    setIsMainModalOpen(true);
  };

  const handleMainDelete = async (id: string) => {
    if (window.confirm('Bu ana grubu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        const result = await deleteStockMainGroup(id, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Ana grup başarıyla silindi');
          fetchMainGroups();
        } else {
          showNotification('error', result.message || 'Silme işlemi sırasında bir hata oluştu');
        }
      } catch (error: unknown) {
        console.error('Silme işlemi sırasında hata oluştu:', error);
        const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Silme işlemi sırasında beklenmeyen bir hata oluştu.';
        showNotification('error', errorMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleMainModalSubmit = async (form: StockMainGroupRequestDto) => {
    const errors: FormErrors = {};
    if (!form.mainGroupCode?.trim()) errors.mainGroupCode = 'Ana grup kodu gereklidir';
    else if (form.mainGroupCode.length > 50) errors.mainGroupCode = 'Ana grup kodu maksimum 50 karakter olmalıdır';
    if (!form.mainGroupName?.trim()) errors.mainGroupName = 'Ana grup adı gereklidir';
    else if (form.mainGroupName.length > 100) errors.mainGroupName = 'Ana grup adı maksimum 100 karakter olmalıdır';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }
    
    setFormErrors({});
    setIsLoading(true);
    
    try {
      if (editingMainGroup) {
        const result = await updateStockMainGroup(editingMainGroup.mainGroupId, form, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Ana grup başarıyla güncellendi');
          fetchMainGroups();
        } else {
          showNotification('error', result.message || 'Güncelleme işlemi sırasında bir hata oluştu');
        }
      } else {
        const result = await createStockMainGroup(form, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Yeni ana grup başarıyla eklendi');
          fetchMainGroups();
        } else {
          showNotification('error', result.message || 'Ekleme işlemi sırasında bir hata oluştu');
        }
      }
    } catch (error: unknown) {
      console.error('Modal submit handler hatası:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Ekleme/Güncelleme işlemi sırasında beklenmeyen bir hata oluştu.';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
      setIsMainModalOpen(false);
      setEditingMainGroup(null);
    }
  };

  // Sub Main Group Handlers
  const handleSubEdit = (subMainGroup: StockSubMainGroupResponseDto) => {
    setEditingSubMainGroup(subMainGroup);
    setFormErrors({});
    setIsSubModalOpen(true);
  };

  const handleSubDelete = async (id: string) => {
    if (window.confirm('Bu alt ana grubu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        const result = await deleteStockSubMainGroup(id, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Alt ana grup başarıyla silindi');
          fetchSubMainGroups();
        } else {
          showNotification('error', result.message || 'Silme işlemi sırasında bir hata oluştu');
        }
      } catch (error: unknown) {
        console.error('Silme işlemi sırasında hata oluştu:', error);
        const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Silme işlemi sırasında beklenmeyen bir hata oluştu.';
        showNotification('error', errorMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSubModalSubmit = async (form: StockSubMainGroupRequestDto) => {
    const errors: FormErrors = {};
    if (!form.subMainGroupCode?.trim()) errors.subMainGroupCode = 'Alt grup kodu gereklidir';
    else if (form.subMainGroupCode.length > 50) errors.subMainGroupCode = 'Alt grup kodu maksimum 50 karakter olmalıdır';
    if (!form.subMainGroupName?.trim()) errors.subMainGroupName = 'Alt grup adı gereklidir';
    else if (form.subMainGroupName.length > 100) errors.subMainGroupName = 'Alt grup adı maksimum 100 karakter olmalıdır';
    if (!form.stockMainGroupId?.trim()) errors.stockMainGroupId = 'Ana grup seçimi gereklidir';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }
    
    // Gerçek companyId ve branchId ile override et
    const dataToSubmit = {
      ...form,
      branchId: user?.branchId || '',
    };

    console.log('📤 Submit edilen data:', dataToSubmit);
    
    setFormErrors({});
    setIsLoading(true);
    
    try {
      if (editingSubMainGroup) {
        const result = await updateStockSubMainGroup(editingSubMainGroup.subMainGroupId, dataToSubmit, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Alt grup başarıyla güncellendi');
          fetchSubMainGroups();
        } else {
          showNotification('error', result.message || 'Güncelleme işlemi sırasında bir hata oluştu');
        }
      } else {
        const result = await createStockSubMainGroup(dataToSubmit, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Yeni alt grup başarıyla eklendi');
          fetchSubMainGroups();
        } else {
          showNotification('error', result.message || 'Ekleme işlemi sırasında bir hata oluştu');
        }
      }
    } catch (error: unknown) {
      console.error('Modal submit handler hatası:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Ekleme/Güncelleme işlemi sırasında beklenmeyen bir hata oluştu.';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
      setIsSubModalOpen(false);
      setEditingSubMainGroup(null);
    }
  };

  const exportData = () => {
    const data = activeTab === 'main' ? filteredMainGroups : filteredSubMainGroups;
    const headers = activeTab === 'main' 
      ? ['Ana Grup Kodu', 'Ana Grup Adı', 'Aktif', 'Şirket', 'Oluşturan', 'Oluşturma Tarihi']
      : ['Alt Grup Kodu', 'Alt Grup Adı', 'Ana Grup', 'Aktif', 'Şirket', 'Oluşturan', 'Oluşturma Tarihi'];
    
    const csvContent = [
      headers,
      ...data.map(g => {
        if (activeTab === 'main') {
          const mainGroup = g as StockMainGroupResponseDto;
          return [
            mainGroup.mainGroupCode,
            mainGroup.mainGroupName,
            mainGroup.isActive ? 'Evet' : 'Hayır',
            mainGroup.companyName || '',
            mainGroup.createdUserId || '',
            mainGroup.creationDate ? new Date(mainGroup.creationDate).toLocaleDateString('tr-TR') : ''
          ];
        } else {
          const subGroup = g as StockSubMainGroupResponseDto;
          return [
            subGroup.subMainGroupCode,
            subGroup.subMainGroupName,
            getMainGroupName(subGroup.stockMainGroupId),
            subGroup.isActive ? 'Evet' : 'Hayır',
            subGroup.companyName || '',
            subGroup.createdUserId || '',
            subGroup.creationDate ? new Date(subGroup.creationDate).toLocaleDateString('tr-TR') : ''
          ];
        }
      })
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${activeTab === 'main' ? 'ana_grup' : 'alt_ana_grup'}_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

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

        {/* Tab Navigation */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex space-x-6">
            <button
              onClick={() => setActiveTab('main')}
              className={`flex items-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'main'
                  ? 'bg-slate-100 text-slate-800'
                  : 'text-gray-600 hover:bg-slate-50'
              }`}
            >
              <Package className="w-4 h-4" />
              Ana Gruplar ({mainGroups.length})
            </button>
            <button
              onClick={() => setActiveTab('sub')}
              className={`flex items-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'sub'
                  ? 'bg-slate-100 text-slate-800'
                  : 'text-gray-600 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              Alt Gruplar ({subMainGroups.length})
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {activeTab === 'main' ? 'Ana Grupları' : 'Alt Ana Grupları'}
              </h1>
              <p className="text-sm text-gray-600 mt-0.5">
                {activeTab === 'main' 
                  ? 'Stok kategorilerini organize edin' 
                  : 'Ana gruplara bağlı alt kategorileri yönetin'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-l-md ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-r-md ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Tablo
                </button>
              </div>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={() => {
                  if (activeTab === 'main') {
                    setEditingMainGroup(null);
                    setFormErrors({});
                    setIsMainModalOpen(true);
                  } else {
                    setEditingSubMainGroup(null);
                    setFormErrors({});
                    setIsSubModalOpen(true);
                  }
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni {activeTab === 'main' ? 'Ana Grup' : 'Alt Ana Grup'} Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam {activeTab === 'main' ? 'Ana Grup' : 'Alt Ana Grup'}</p>
            <p className="text-xl font-semibold text-gray-900">
              {activeTab === 'main' ? mainGroups.length : subMainGroups.length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Aktif</p>
            <p className="text-xl font-semibold text-gray-900">
              {activeTab === 'main' 
                ? mainGroups.filter(g => g.isActive).length
                : subMainGroups.filter(g => g.isActive).length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Pasif</p>
            <p className="text-xl font-semibold text-gray-900">
              {activeTab === 'main' 
                ? mainGroups.filter(g => !g.isActive).length
                : subMainGroups.filter(g => !g.isActive).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className={`grid grid-cols-1 ${activeTab === 'sub' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-3 items-center`}>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder={`${activeTab === 'main' ? 'Ana grup' : 'Alt ana grup'} adı, kodu ile ara...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            {activeTab === 'sub' && (
              <select
                value={selectedMainGroup}
                onChange={(e) => setSelectedMainGroup(e.target.value)}
                className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              >
                <option value="">Tüm Ana Gruplar</option>
                {mainGroups.map(mainGroup => (
                  <option key={mainGroup.mainGroupId} value={mainGroup.mainGroupId}>
                    {mainGroup.mainGroupName}
                  </option>
                ))}
              </select>
            )}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : currentItems.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeTab === 'main' ? 'Hiç Ana Grup Bulunamadı' : 'Hiç Alt Ana Grup Bulunamadı'}
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              {activeTab === 'main' 
                ? 'Yeni bir ana grup oluşturarak başlayın.' 
                : 'Yeni bir alt ana grup oluşturarak başlayın veya ana grup filtrelerini kontrol edin.'}
            </p>
            <button
              onClick={() => {
                if (activeTab === 'main') {
                  setEditingMainGroup(null);
                  setFormErrors({});
                  setIsMainModalOpen(true);
                } else {
                  setEditingSubMainGroup(null);
                  setFormErrors({});
                  setIsSubModalOpen(true);
                }
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk {activeTab === 'main' ? 'Ana Grubu' : 'Alt Ana Grubu'} Oluştur
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((item) => {
              if (activeTab === 'main') {
                const mainGroup = item as StockMainGroupResponseDto;
                return (
                  <div key={mainGroup.mainGroupId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2 py-0.5 rounded text-xs font-medium border bg-slate-100 text-slate-700 border-slate-200">
                        Ana Grup
                      </span>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleMainEdit(mainGroup)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleMainDelete(mainGroup.mainGroupId)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 mb-2">
                      <div className="text-xs text-gray-500">
                        <span className="font-medium text-gray-700">Kod:</span> {mainGroup.mainGroupCode}
                      </div>
                      <h3 className="font-medium text-gray-900 text-sm">{mainGroup.mainGroupName}</h3>
                    </div>

                    <div className="flex items-center justify-between border-t pt-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(mainGroup.isActive)}`}>
                        {mainGroup.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {mainGroup.creationDate ? new Date(mainGroup.creationDate).toLocaleDateString('tr-TR') : ''}
                      </span>
                    </div>
                  </div>
                );
              } else {
                const subGroup = item as StockSubMainGroupResponseDto;
                return (
                  <div key={subGroup.subMainGroupId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2 py-0.5 rounded text-xs font-medium border bg-slate-100 text-slate-700 border-slate-200">
                        Alt Ana Grup
                      </span>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleSubEdit(subGroup)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleSubDelete(subGroup.subMainGroupId)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 mb-2">
                      <div className="text-xs text-gray-500">
                        <span className="font-medium text-gray-700">Kod:</span> {subGroup.subMainGroupCode}
                      </div>
                      <h3 className="font-medium text-gray-900 text-sm">{subGroup.subMainGroupName}</h3>
                      <div className="text-xs text-gray-500">
                        <span className="font-medium text-gray-700">Ana Grup:</span> {getMainGroupName(subGroup.stockMainGroupId)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(subGroup.isActive)}`}>
                        {subGroup.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {subGroup.creationDate ? new Date(subGroup.creationDate).toLocaleDateString('tr-TR') : ''}
                      </span>
                    </div>
                  </div>
                );
              }
            })}
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {activeTab === 'main' ? 'Ana Grup Adı' : 'Alt Ana Grup Adı'}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kod
                    </th>
                    {activeTab === 'sub' && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ana Grup
                      </th>
                    )}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Şirket
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Oluşturma Tarihi
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((item) => {
                    if (activeTab === 'main') {
                      const mainGroup = item as StockMainGroupResponseDto;
                      return (
                        <tr key={mainGroup.mainGroupId} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {mainGroup.mainGroupName}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 font-mono">
                              {mainGroup.mainGroupCode}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(mainGroup.isActive)}`}>
                              {mainGroup.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {mainGroup.companyName || mainGroup.companyId || '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {mainGroup.creationDate ? new Date(mainGroup.creationDate).toLocaleDateString('tr-TR') : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => handleMainEdit(mainGroup)}
                                disabled={isLoading}
                                className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleMainDelete(mainGroup.mainGroupId)}
                                disabled={isLoading}
                                className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    } else {
                      const subGroup = item as StockSubMainGroupResponseDto;
                      return (
                        <tr key={subGroup.subMainGroupId} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {subGroup.subMainGroupName}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 font-mono">
                              {subGroup.subMainGroupCode}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {getMainGroupName(subGroup.stockMainGroupId)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(subGroup.isActive)}`}>
                              {subGroup.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {subGroup.companyName || subGroup.companyId || '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {subGroup.creationDate ? new Date(subGroup.creationDate).toLocaleDateString('tr-TR') : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => handleSubEdit(subGroup)}
                                disabled={isLoading}
                                className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleSubDelete(subGroup.subMainGroupId)}
                                disabled={isLoading}
                                className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> - 
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, activeTab === 'main' ? filteredMainGroups.length : filteredSubMainGroups.length)}</span> arası, 
                toplam <span className="font-medium">{activeTab === 'main' ? filteredMainGroups.length : filteredSubMainGroups.length}</span> kayıt gösteriliyor
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-sm text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Group Modal */}
        <StockMainGroupModal
          open={isMainModalOpen}
          onClose={() => {
            setIsMainModalOpen(false);
            setEditingMainGroup(null);
            setFormErrors({});
          }}
          onSubmit={handleMainModalSubmit}
          initialData={editingMainGroup}
          loading={isLoading}
          errors={formErrors}
        />

        {/* Sub Main Group Modal */}
        <StockSubMainGroupModal
          open={isSubModalOpen}
          onClose={() => {
            setIsSubModalOpen(false);
            setEditingSubMainGroup(null);
            setFormErrors({});
          }}
          onSubmit={handleSubModalSubmit}
          initialData={editingSubMainGroup}
          mainGroups={mainGroups}
          loading={isLoading}
          errors={formErrors}
          companyId={user?.companyId || ''}
          branchId={user?.branchId || ''}
        />
      </div>
    </div>
  );
};

export default StockMainSubGroupPage;
