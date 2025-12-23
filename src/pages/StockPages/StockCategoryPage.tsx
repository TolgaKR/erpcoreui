import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, Tag, Download, AlertCircle, CheckCircle,
  X, Save, FileText
} from 'lucide-react';
import StockCategoryModal from '../../modals/stock/StockCategoryModal';
import { StockCategoryResponseDto, StockCategoryRequestDto } from '../../types/stockCategory';
import { StockCategoryService } from '../../services/stockCategoryService';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const StockCategoryPage: React.FC = () => {
  const { user, loading } = useAuth();
  
  const [categories, setCategories] = useState<StockCategoryResponseDto[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<StockCategoryResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<StockCategoryResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [currentPage, setCurrentPage] = useState(1); 
  const [itemsPerPage] = useState(8); 

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';
  // Auth user shape in this project uses `id` (not `userId`)
  const userId = (user as unknown as { id?: string })?.id || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const getStatusColor = useCallback((isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  }, []);

  const validateForm = (data: StockCategoryRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.categoryCode) errors.categoryCode = 'Kategori kodu gereklidir.';
    if (!data.categoryName) errors.categoryName = 'Kategori adı gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (formData: StockCategoryRequestDto) => {
    if (!validateForm(formData)) return;

    setIsLoading(true);
    try {
      if (editingCategory) {
        await StockCategoryService.updateStockCategory(editingCategory.categoryId, formData, companyId, userId);
        setCategories(prev => prev.map(c => c.categoryId === editingCategory.categoryId ? { ...c, ...formData } : c));
        showNotification('success', 'Stok kategorisi başarıyla güncellendi.');
      } else {
        const newCategory = await StockCategoryService.createStockCategory(formData, companyId, userId);
        setCategories(prev => [...prev, newCategory]);
        showNotification('success', 'Stok kategorisi başarıyla oluşturuldu.');
      }
      resetForm();
    } catch (error: unknown) { 
      console.error('Error saving stock category:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Stok kategorisi kaydedilirken bir hata oluştu.'; 
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category: StockCategoryResponseDto) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (categoryId: string) => {
    if (!window.confirm('Bu stok kategorisini silmek istediğinizden emin misiniz?')) return;

    setIsLoading(true);
    try {
      await StockCategoryService.deleteStockCategory(categoryId, companyId, userId);
      setCategories(prev => prev.filter(c => c.categoryId !== categoryId));
      showNotification('success', 'Stok kategorisi başarıyla silindi.');
    } catch (error: unknown) { 
      console.error('Error deleting stock category:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Stok kategorisi silinirken bir hata oluştu.'; 
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = useCallback(() => {
    setEditingCategory(null);
    setIsModalOpen(false);
    setFormErrors({});
  }, []); 

  const exportData = () => {
    const csv = [
      ['Kategori Kodu', 'Kategori Adı', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredCategories.map(category => [
        category.categoryCode,
        category.categoryName,
        category.isActive ? 'Aktif' : 'Pasif',
        category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : '-'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); 
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `stock-categories-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddNew = () => {
    setEditingCategory(null); 
    setIsModalOpen(true);
  };

  const fetchCategories = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await StockCategoryService.getAllStockCategories(companyId);
      setCategories(data);
    } catch (error: unknown) { 
      console.error('Error fetching categories:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Stok kategorileri yüklenirken bir hata oluştu.'; 
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    if (user && !loading) {
      fetchCategories();
    }
  }, [fetchCategories, user, loading]);

  useEffect(() => {
    const filtered = categories.filter(category => {
      const matchesSearch = !searchTerm ||
        (category.categoryName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (category.categoryCode || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && category.isActive) ||
        (selectedStatus === 'INACTIVE' && !category.isActive);
      
      return matchesSearch && matchesStatus;
    });
    setFilteredCategories(filtered);
    setCurrentPage(1); 
  }, [searchTerm, selectedStatus, categories]);

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredCategories.slice(startIndex, endIndex);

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

  if (!user || !companyId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded border p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Yetkilendirme Hatası</h3>
          <p className="text-sm text-gray-600">
            Kullanıcı bilgileri alınamadı veya şirket ID'si eksik. Lütfen tekrar giriş yapın veya yöneticinize danışın.
          </p>
        </div>
      </div>
    );
  }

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
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Kategorileri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok kategorilerini yönetin</p>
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
                onClick={handleAddNew}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Kategori
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Kategori</p>
            <p className="text-xl font-semibold text-gray-900">{categories.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Aktif Kategori</p>
            <p className="text-xl font-semibold text-gray-900">
              {categories.filter(c => c.isActive).length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Pasif Kategori</p>
            <p className="text-xl font-semibold text-gray-900">
              {categories.filter(c => !c.isActive).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Stok kategori adı, kodu ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            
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
        ) : filteredCategories.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <Tag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Hiç Stok Kategorisi Bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : 'Yeni bir stok kategorisi oluşturarak başlayın.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Stok Kategorisini Oluştur
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((category) => (
              <div key={category.categoryId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border-slate-200">
                    Stok Kategorisi
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(category)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(category.categoryId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 mb-2">
                  <div className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">Kod:</span> {category.categoryCode}
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm">{category.categoryName}</h3>
                </div>

                <div className="flex items-center justify-between border-t pt-2">
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded border ${getStatusColor(category.isActive)}`}>
                    {category.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : ''}
                  </span>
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori Adı
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kod
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Oluşturulma Tarihi
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((category) => (
                    <tr key={category.categoryId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {category.categoryName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 font-mono">
                          {category.categoryCode}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(category.isActive)}`}>
                          {category.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(category)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(category.categoryId)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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

        {/* Modal */}
        <StockCategoryModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingCategory}
          loading={isLoading}
          errors={formErrors}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default StockCategoryPage;
