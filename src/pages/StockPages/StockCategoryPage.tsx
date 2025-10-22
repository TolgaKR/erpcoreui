import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, Tag, Download, AlertCircle, CheckCircle, Hash
} from 'lucide-react';
import StockCategoryModal from '../../modals/stock/StockCategoryModal';
import { StockCategoryResponseDto, StockCategoryRequestDto } from '../../types/stockCategory';
import { StockSubMainGroupResponseDto } from '../../types/stockSubMainGroup';
import { StockCategoryService } from '../../services/stockCategoryService';
import { getStockSubMainGroupsByCompanyId } from '../../services/stockSubMainGroupService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const StockCategoryPage: React.FC = () => {
  const { user, loading } = useAuth();
  
  const [categories, setCategories] = useState<StockCategoryResponseDto[]>([]);
  const [stockSubMainGroups, setStockSubMainGroups] = useState<StockSubMainGroupResponseDto[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<StockCategoryResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<StockCategoryResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';
  const userId = user?.userId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchCategories = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await StockCategoryService.getAllStockCategories(companyId);
      console.log('Fetched categories:', data);
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      showNotification('error', 'Stok kategorileri yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  const fetchStockSubMainGroups = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await getStockSubMainGroupsByCompanyId(companyId);
      console.log('Fetched stock sub main groups:', data);
      setStockSubMainGroups(data);
    } catch (error) {
      console.error('Error fetching stock sub main groups:', error);
      showNotification('error', 'Stok alt ana grupları yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    if (user && !loading) {
      fetchCategories();
      fetchStockSubMainGroups();
    }
  }, [fetchCategories, fetchStockSubMainGroups, user, loading]);

  useEffect(() => {
    const filtered = categories.filter(category => {
      const matchesSearch = !searchTerm ||
        category.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.categoryCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && category.isActive) ||
        (selectedStatus === 'INACTIVE' && !category.isActive);
      
      return matchesSearch && matchesStatus;
    });
    setFilteredCategories(filtered);
  }, [searchTerm, selectedStatus, categories]);

  const validateForm = (data: StockCategoryRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.categoryCode) errors.categoryCode = 'Kategori kodu gereklidir.';
    if (!data.categoryName) errors.categoryName = 'Kategori adı gereklidir.';
    if (!data.stockSubMainGroupId) errors.stockSubMainGroupId = 'Stok alt ana grup seçimi gereklidir.';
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
    } catch (error) {
      console.error('Error saving stock category:', error);
      showNotification('error', 'Stok kategorisi kaydedilirken bir hata oluştu.');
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
    } catch (error) {
      console.error('Error deleting stock category:', error);
      showNotification('error', 'Stok kategorisi silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingCategory(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  const exportData = () => {
    const csv = [
      ['Kategori Kodu', 'Kategori Adı', 'Stok Alt Ana Grup', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredCategories.map(category => [
        category.categoryCode,
        category.categoryName,
        category.stockSubMainGroupName || '-',
        category.isActive ? 'Aktif' : 'Pasif',
        category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : '-'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `stock-categories-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Kullanıcı bilgileri yüklenemedi.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Stok Kategorileri</h1>
          <p className="text-gray-600 dark:text-gray-400">Stok kategorilerini yönetin</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yeni Stok Kategorisi
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`p-4 rounded-lg flex items-center ${
          notification.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 mr-2" />
          ) : (
            <AlertCircle className="w-5 h-5 mr-2" />
          )}
          {notification.message}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Kategori kodu veya adı ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Tüm Durumlar</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Pasif</option>
          </select>

          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === 'cards' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              Kartlar
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === 'table' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              Tablo
            </button>
            <button
              onClick={exportData}
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1" />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="text-center py-12">
          <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Stok kategorisi bulunamadı</h3>
          <p className="text-gray-600 dark:text-gray-400">Henüz stok kategorisi eklenmemiş veya arama kriterlerinize uygun kategori bulunamadı.</p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <div key={category.categoryId} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Tag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {category.categoryName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {category.categoryCode}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(category.categoryId)}
                    className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Stok Alt Ana Grup:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {category.stockSubMainGroupName || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Durum:</span>
                  <span className={`text-sm font-medium ${
                    category.isActive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {category.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Oluşturulma:</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : '-'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Kategori Bilgileri
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Stok Alt Ana Grup
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Oluşturulma Tarihi
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCategories.map((category) => (
                  <tr key={category.categoryId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg mr-3">
                          <Tag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {category.categoryName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {category.categoryCode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{category.stockSubMainGroupName || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        category.isActive 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {category.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(category.categoryId)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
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

      {/* Modal */}
      <StockCategoryModal
        open={isModalOpen}
        onClose={resetForm}
        onSubmit={handleSubmit}
        initialData={editingCategory}
        loading={isLoading}
        errors={formErrors}
        stockSubMainGroups={stockSubMainGroups}
        companyId={companyId}
        branchId={branchId}
      />
    </div>
  );
};

export default StockCategoryPage;
















