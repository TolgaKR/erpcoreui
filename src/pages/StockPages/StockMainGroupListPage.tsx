import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Plus, Edit, Trash2, Filter, Download, CheckCircle, Package, Building, Users, Code, Calendar, AlertCircle, RefreshCw
} from 'lucide-react';
import StockMainGroupModal from '../../modals/stock/StockMainGroupModal';
import { getAllStockMainGroups, createStockMainGroup, updateStockMainGroup, deleteStockMainGroup } from '../../services/stockMainGroupService';
import { StockMainGroupRequestDto, StockMainGroupResponseDto } from '../../types/stockMainGroup';
import { useAuth } from '../../context/AuthContext';

// TypeScript interfaces
interface FormErrors {
  [key: string]: string;
}

// Main Component
const StockMainGroupManagement: React.FC = () => {
  const [mainGroups, setMainGroups] = useState<StockMainGroupResponseDto[]>([]);
  const [filteredMainGroups, setFilteredMainGroups] = useState<StockMainGroupResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // 'ACTIVE' | 'INACTIVE'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMainGroup, setEditingMainGroup] = useState<StockMainGroupResponseDto | null>(null);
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

  useEffect(() => {
    fetchMainGroups();
  }, [fetchMainGroups]);

  // Filtering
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

  // Pagination
  const totalPages = Math.ceil(filteredMainGroups.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredMainGroups.slice(startIndex, endIndex);

  const handleEdit = (mainGroup: StockMainGroupResponseDto) => {
    setEditingMainGroup(mainGroup);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu stok ana grubunu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        const result = await deleteStockMainGroup(id, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Stok ana grubu başarıyla silindi');
          fetchMainGroups(); // Refresh list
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

  const exportData = () => {
    const csvContent = [
      ['Ana Grup Kodu', 'Ana Grup Adı', 'Aktif', 'Şirket', 'Oluşturan', 'Oluşturma Tarihi'],
      ...filteredMainGroups.map(g => [
        g.mainGroupCode,
        g.mainGroupName,
        g.isActive ? 'Evet' : 'Hayır',
        g.companyName || '',
        g.createdUserId || '',
        g.creationDate ? new Date(g.creationDate).toLocaleDateString('tr-TR') : ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_ana_grup_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getGroupIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('elektronik')) return '🔌';
    if (lowerName.includes('mobilya')) return '🪑';
    if (lowerName.includes('giyim') || lowerName.includes('tekstil')) return '👕';
    if (lowerName.includes('gıda') || lowerName.includes('içecek')) return '🍕';
    if (lowerName.includes('otomotiv')) return '🚗';
    if (lowerName.includes('sağlık') || lowerName.includes('kozmetik')) return '💊';
    if (lowerName.includes('spor')) return '⚽';
    if (lowerName.includes('kitap')) return '📚';
    return '📦';
  };

  // Modal submit handler
  const handleModalSubmit = async (form: StockMainGroupRequestDto) => {
    // Validation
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
        const updatedMainGroup = {
          ...editingMainGroup,
          ...form,
          updatedUserId: user?.id,
          updateDate: new Date().toISOString()
        };
        const result = await updateStockMainGroup(editingMainGroup.mainGroupId, updatedMainGroup, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Stok ana grubu başarıyla güncellendi');
          fetchMainGroups(); // Refresh list
        } else {
          showNotification('error', result.message || 'Güncelleme işlemi sırasında bir hata oluştu');
        }
      } else {
        const newMainGroup: StockMainGroupRequestDto = {
          ...form,
          isActive: true,
        };
        const result = await createStockMainGroup(newMainGroup, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Yeni stok ana grubu başarıyla eklendi');
          fetchMainGroups(); // Refresh list
        } else {
          showNotification('error', result.message || 'Ekleme işlemi sırasında bir hata oluştu');
        }
      }
    } catch (error) {
      console.error('Modal submit handler hatası:', error);
      showNotification('error', 'Ekleme/Güncelleme işlemi sırasında beklenmeyen bir hata oluştu.');
    } finally {
      setIsLoading(false);
      setIsModalOpen(false);
      setEditingMainGroup(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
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

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Ana Grupları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok kategorilerini organize edin</p>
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
                  setEditingMainGroup(null);
                  setFormErrors({});
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Ana Grup Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Package className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Toplam Ana Grup</p>
                <p className="text-lg font-semibold text-gray-900">
                  {mainGroups.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Users className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Şirket Sayısı</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(mainGroups.map(g => g.companyId)).size}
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
                <p className="text-lg font-semibold text-gray-900">{filteredMainGroups.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Ana grup adı, kodu ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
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
              {filteredMainGroups.length} ana grup listeleniyor
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
              {currentItems.map((mainGroup) => (
                <div key={mainGroup.mainGroupId} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 relative">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <div className="text-xl mr-2">
                        {getGroupIcon(mainGroup.mainGroupName || '')}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 text-sm mb-0.5">{mainGroup.mainGroupName}</h3>
                        <p className="text-xs text-gray-600 font-mono">{mainGroup.mainGroupCode}</p>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(mainGroup)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(mainGroup.mainGroupId)}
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
                    <div className="flex items-center text-xs text-gray-600">
                      <Building className="w-3 h-3 mr-1" />
                      <span>Durum: {mainGroup.isActive ? 'Aktif' : 'Pasif'}</span>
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
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ana Grup Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Organizasyon
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturma Bilgisi
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((mainGroup) => (
                      <tr key={mainGroup.mainGroupId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="text-xl mr-3">
                              {getGroupIcon(mainGroup.mainGroupName || '')}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {mainGroup.mainGroupName}
                              </div>
                              <div className="text-xs text-gray-500 font-mono">
                                {mainGroup.mainGroupCode}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              mainGroup.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {mainGroup.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building className="w-3 h-3 mr-1 text-gray-400" />
                              Şirket: {mainGroup.companyName || mainGroup.companyId || ''}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                              {mainGroup.creationDate ? new Date(mainGroup.creationDate).toLocaleDateString('tr-TR') : ''}
                            </div>
                            <div className="text-xs text-gray-500">
                              Oluşturan: {mainGroup.createdUserId || ''}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(mainGroup)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 mr-2 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(mainGroup.mainGroupId)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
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
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded-lg shadow-sm px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredMainGroups.length)}</span> arası, 
                toplam <span className="font-medium">{filteredMainGroups.length}</span> ana grup gösteriliyor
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

        {/* Modal */}
        <StockMainGroupModal
          open={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingMainGroup(null);
            setFormErrors({});
          }}
          onSubmit={handleModalSubmit}
          initialData={editingMainGroup}
          loading={isLoading}
          errors={formErrors}
        />
      </div>
    </div>
  );
};

export default StockMainGroupManagement;