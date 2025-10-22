import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Plus, Edit, Trash2, Filter, Download, CheckCircle, Package, Building, Users, Code, Calendar, AlertCircle, RefreshCw, ChevronDown
} from 'lucide-react';
import StockMainGroupModal from '../../modals/stock/StockMainGroupModal';
import StockSubMainGroupModal from '../../modals/stock/StockSubMainGroupModal';
import { getAllStockMainGroups, createStockMainGroup, updateStockMainGroup, deleteStockMainGroup } from '../../services/stockMainGroupService';
import { getAllStockSubMainGroups, createStockSubMainGroup, updateStockSubMainGroup, deleteStockSubMainGroup } from '../../services/stockSubMainGroupService';
import { StockMainGroupRequestDto, StockMainGroupResponseDto } from '../../types/stockMainGroup';
import { StockSubMainGroupRequestDto, StockSubMainGroupResponseDto } from '../../types/stockSubMainGroup';
import { useAuth } from '../../context/AuthContext';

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
    } catch (error) {
      console.error('Ana gruplar çekilirken hata oluştu:', error);
      showNotification('error', 'Ana gruplar yüklenirken beklenmeyen bir hata oluştu.');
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
    } catch (error) {
      console.error('Alt ana gruplar çekilirken hata oluştu:', error);
      showNotification('error', 'Alt ana gruplar yüklenirken beklenmeyen bir hata oluştu.');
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
      } catch (error) {
        console.error('Silme işlemi sırasında hata oluştu:', error);
        showNotification('error', 'Silme işlemi sırasında beklenmeyen bir hata oluştu.');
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
    } catch (error) {
      console.error('Modal submit handler hatası:', error);
      showNotification('error', 'Ekleme/Güncelleme işlemi sırasında beklenmeyen bir hata oluştu.');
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
      } catch (error) {
        console.error('Silme işlemi sırasında hata oluştu:', error);
        showNotification('error', 'Silme işlemi sırasında beklenmeyen bir hata oluştu.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSubModalSubmit = async (form: StockSubMainGroupRequestDto) => {
    const errors: FormErrors = {};
    if (!form.subMainGroupCode?.trim()) errors.subMainGroupCode = 'Alt ana grup kodu gereklidir';
    else if (form.subMainGroupCode.length > 50) errors.subMainGroupCode = 'Alt ana grup kodu maksimum 50 karakter olmalıdır';
    if (!form.subMainGroupName?.trim()) errors.subMainGroupName = 'Alt ana grup adı gereklidir';
    else if (form.subMainGroupName.length > 100) errors.subMainGroupName = 'Alt ana grup adı maksimum 100 karakter olmalıdır';
    if (!form.stockMainGroupId?.trim()) errors.stockMainGroupId = 'Ana grup seçimi gereklidir';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }
    
    setFormErrors({});
    setIsLoading(true);
    
    try {
      if (editingSubMainGroup) {
        const result = await updateStockSubMainGroup(editingSubMainGroup.subMainGroupId, form, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Alt ana grup başarıyla güncellendi');
          fetchSubMainGroups();
        } else {
          showNotification('error', result.message || 'Güncelleme işlemi sırasında bir hata oluştu');
        }
      } else {
        const result = await createStockSubMainGroup(form, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Yeni alt ana grup başarıyla eklendi');
          fetchSubMainGroups();
        } else {
          showNotification('error', result.message || 'Ekleme işlemi sırasında bir hata oluştu');
        }
      }
    } catch (error) {
      console.error('Modal submit handler hatası:', error);
      showNotification('error', 'Ekleme/Güncelleme işlemi sırasında beklenmeyen bir hata oluştu.');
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
      : ['Alt Ana Grup Kodu', 'Alt Ana Grup Adı', 'Ana Grup', 'Aktif', 'Şirket', 'Oluşturan', 'Oluşturma Tarihi'];
    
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
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${activeTab === 'main' ? 'ana_grup' : 'alt_ana_grup'}_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-30 p-4 rounded-md shadow-lg ${
          notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center">
            {notification.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
            )}
            <span className={`text-xs font-medium ${
              notification.type === 'success' ? 'text-green-800' : 'text-red-800'
            }`}>
              {notification.message}
            </span>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('main')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'main'
                  ? 'border-slate-500 text-slate-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Package className="w-4 h-4" />
                <span>Ana Gruplar ({mainGroups.length})</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('sub')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sub'
                  ? 'border-slate-500 text-slate-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <ChevronDown className="w-4 h-4" />
                <span>Alt Ana Gruplar ({subMainGroups.length})</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
            <div className="flex justify-between items-center">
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
              <div className="flex space-x-2">
                <div className="flex border border-gray-300 rounded-md">
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`px-3 py-1.5 text-xs font-medium ${
                      viewMode === 'cards' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                    }`}
                  >
                    Kart Görünümü
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-3 py-1.5 text-xs font-medium ${
                      viewMode === 'table' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                    }`}
                  >
                    Tablo Görünümü
                  </button>
                </div>
                <button
                  onClick={exportData}
                  disabled={isLoading}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  <Download className="w-3 h-3 mr-1" />
                  CSV İndir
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
                  className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Yeni {activeTab === 'main' ? 'Ana Grup' : 'Alt Ana Grup'} Ekle
                </button>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-1.5 bg-slate-100 rounded-lg">
                  {activeTab === 'main' ? <Package className="w-4 h-4 text-slate-600" /> : <ChevronDown className="w-4 h-4 text-slate-600" />}
                </div>
                <div className="ml-3">
                  <p className="text-xs text-gray-600">
                    Toplam {activeTab === 'main' ? 'Ana Grup' : 'Alt Ana Grup'}
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    {activeTab === 'main' ? mainGroups.length : subMainGroups.length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-1.5 bg-emerald-100 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs text-gray-600">Aktif</p>
                  <p className="text-lg font-semibold text-emerald-700">
                    {activeTab === 'main' 
                      ? mainGroups.filter(g => g.isActive).length
                      : subMainGroups.filter(g => g.isActive).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-1.5 bg-red-100 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs text-gray-600">Pasif</p>
                  <p className="text-lg font-semibold text-red-700">
                    {activeTab === 'main' 
                      ? mainGroups.filter(g => !g.isActive).length
                      : subMainGroups.filter(g => !g.isActive).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center">
                <div className="p-1.5 bg-slate-100 rounded-lg">
                  <Filter className="w-4 h-4 text-slate-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs text-gray-600">Filtrelenmiş</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {activeTab === 'main' ? filteredMainGroups.length : filteredSubMainGroups.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
            <div className={`grid grid-cols-1 ${activeTab === 'sub' ? 'md:grid-cols-5' : 'md:grid-cols-4'} gap-3`}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                  type="text"
                  placeholder={`${activeTab === 'main' ? 'Ana grup' : 'Alt ana grup'} adı, kodu ile ara...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
                />
              </div>
              {activeTab === 'sub' && (
                <select
                  value={selectedMainGroup}
                  onChange={(e) => setSelectedMainGroup(e.target.value)}
                  className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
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
                className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
              >
                <option value="">Tüm Durumlar</option>
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Pasif</option>
              </select>
              <div className="text-xs text-gray-600 flex items-center">
                <RefreshCw className="w-3 h-3 mr-1" />
                {activeTab === 'main' ? filteredMainGroups.length : filteredSubMainGroups.length} kayıt listeleniyor
              </div>
            </div>
          </div>

          {/* Content */}
          {viewMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
              {currentItems.map((item) => {
                if (activeTab === 'main') {
                  const mainGroup = item as StockMainGroupResponseDto;
                  return (
                    <div key={mainGroup.mainGroupId} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 relative">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900 text-sm mb-0.5">{mainGroup.mainGroupName}</h3>
                          <p className="text-xs text-gray-600 font-mono">{mainGroup.mainGroupCode}</p>
                        </div>
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleMainEdit(mainGroup)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleMainDelete(mainGroup.mainGroupId)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 mb-3">
                        <div className="flex items-center text-xs text-gray-600">
                          <Code className="w-3 h-3 mr-1" />
                          <span>Kod: {mainGroup.mainGroupCode}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Durum:</span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(mainGroup.isActive)}`}>
                            {mainGroup.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <Users className="w-3 h-3 mr-1" />
                          <span>Şirket: {mainGroup.companyName || mainGroup.companyId || ''}</span>
                        </div>
                      </div>

                      <div className="border-t pt-3 text-xs text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          <span>
                            {mainGroup.creationDate ? new Date(mainGroup.creationDate).toLocaleDateString('tr-TR') : ''} 
                            - {mainGroup.createdUserId || ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                } else {
                  const subGroup = item as StockSubMainGroupResponseDto;
                  return (
                    <div key={subGroup.subMainGroupId} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 relative">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900 text-sm mb-0.5">{subGroup.subMainGroupName}</h3>
                          <p className="text-xs text-gray-600 font-mono">{subGroup.subMainGroupCode}</p>
                        </div>
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleSubEdit(subGroup)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleSubDelete(subGroup.subMainGroupId)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 mb-3">
                        <div className="flex items-center text-xs text-gray-600">
                          <Code className="w-3 h-3 mr-1" />
                          <span>Kod: {subGroup.subMainGroupCode}</span>
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <ChevronDown className="w-3 h-3 mr-1" />
                          <span>Ana Grup: {getMainGroupName(subGroup.stockMainGroupId)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Durum:</span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(subGroup.isActive)}`}>
                            {subGroup.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <Users className="w-3 h-3 mr-1" />
                          <span>Şirket: {subGroup.companyName || subGroup.companyId || ''}</span>
                        </div>
                      </div>

                      <div className="border-t pt-3 text-xs text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          <span>
                            {subGroup.creationDate ? new Date(subGroup.creationDate).toLocaleDateString('tr-TR') : ''} 
                            - {subGroup.createdUserId || ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
              })}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {activeTab === 'main' ? 'Ana Grup' : 'Alt Ana Grup'}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kod
                      </th>
                      {activeTab === 'sub' && (
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ana Grup
                        </th>
                      )}
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Şirket
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturma Tarihi
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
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
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="p-1.5 bg-slate-100 rounded-lg mr-3">
                                  <Package className="w-4 h-4 text-slate-600" />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {mainGroup.mainGroupName}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900 font-mono">
                                {mainGroup.mainGroupCode}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(mainGroup.isActive)}`}>
                                {mainGroup.isActive ? 'Aktif' : 'Pasif'}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {mainGroup.companyName || mainGroup.companyId || ''}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {mainGroup.creationDate ? new Date(mainGroup.creationDate).toLocaleDateString('tr-TR') : ''}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={() => handleMainEdit(mainGroup)}
                                  disabled={isLoading}
                                  className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleMainDelete(mainGroup.mainGroupId)}
                                  disabled={isLoading}
                                  className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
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
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="p-1.5 bg-slate-100 rounded-lg mr-3">
                                  <ChevronDown className="w-4 h-4 text-slate-600" />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {subGroup.subMainGroupName}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900 font-mono">
                                {subGroup.subMainGroupCode}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {getMainGroupName(subGroup.stockMainGroupId)}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(subGroup.isActive)}`}>
                                {subGroup.isActive ? 'Aktif' : 'Pasif'}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {subGroup.companyName || subGroup.companyId || ''}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {subGroup.creationDate ? new Date(subGroup.creationDate).toLocaleDateString('tr-TR') : ''}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={() => handleSubEdit(subGroup)}
                                  disabled={isLoading}
                                  className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleSubDelete(subGroup.subMainGroupId)}
                                  disabled={isLoading}
                                  className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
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
            <div className="bg-white rounded-lg shadow-sm px-4 py-3 mb-4">
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-700">
                  <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> - 
                  <span className="font-medium">{Math.min(currentPage * itemsPerPage, activeTab === 'main' ? filteredMainGroups.length : filteredSubMainGroups.length)}</span> arası, 
                  toplam <span className="font-medium">{activeTab === 'main' ? filteredMainGroups.length : filteredSubMainGroups.length}</span> kayıt gösteriliyor
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-2 py-1 border border-gray-300 rounded-md text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Önceki
                  </button>
                  <span className="px-2 py-1 text-xs text-gray-700">
                    Sayfa {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-2 py-1 border border-gray-300 rounded-md text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Sonraki
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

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
      />
    </div>
  );
};

export default StockMainSubGroupPage;
