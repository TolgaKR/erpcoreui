import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Edit, Trash2, Tag, AlertCircle, CheckCircle, RefreshCw, Grid
} from 'lucide-react';
import { 
  createQuickSaleCategory, 
  updateQuickSaleCategory, 
  deleteQuickSaleCategory,
  getQuickSaleCategoriesByBranch
} from '../../services/quickSaleCategoryService';
import { QuickSaleCategoryResponseDto, QuickSaleCategoryRequestDto } from '../../types/quickSaleCategory';
import { useAuth } from '../../context';
import QuickSaleCategoryModal from '../../modals/quickSale/QuickSaleCategoryModal';

interface FormErrors {
  [key: string]: string;
}

const QuickSaleCategoryPage: React.FC = () => {
  const [categories, setCategories] = useState<QuickSaleCategoryResponseDto[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<QuickSaleCategoryResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<QuickSaleCategoryResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { user } = useAuth();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchCategories = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) {
      showNotification('error', 'Kullanıcı bilgileri eksik');
      return;
    }

    setIsLoading(true);
    try {
      const result = await getQuickSaleCategoriesByBranch(user.companyId, user.branchId);
      
      if (result.ok) {
        setCategories(result.data);
        showNotification('success', `${result.data.length} kategori yüklendi`);
      } else {
        showNotification('error', result.message || 'Kategoriler yüklenemedi');
      }
    } catch (error) {
      console.error('Kategori fetch hatası:', error);
      showNotification('error', 'Kategoriler yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId, user?.branchId, showNotification]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const filtered = categories.filter(cat =>
      cat.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCategories(filtered);
  }, [searchTerm, categories]);

  const handleSubmit = async (formData: QuickSaleCategoryRequestDto) => {
    setIsLoading(true);
    setFormErrors({});
    
    try {
      let result;
      if (editingCategory) {
        result = await updateQuickSaleCategory(
          editingCategory.categoryId, 
          formData, 
          user?.companyId, 
          user?.id
        );
      } else {
        result = await createQuickSaleCategory(formData, user?.companyId, user?.id);
      }

      if (result.ok) {
        showNotification('success', editingCategory ? 'Kategori güncellendi' : 'Kategori eklendi');
        fetchCategories();
        handleCloseModal();
      } else {
        showNotification('error', result.message || 'İşlem başarısız');
      }
    } catch (error) {
      console.error('Kategori kayıt hatası:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category: QuickSaleCategoryResponseDto) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (categoryId: string) => {
    const category = categories.find(c => c.categoryId === categoryId);
    if (!category) return;

    if (window.confirm(`"${category.categoryName}" kategorisini silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteQuickSaleCategory(categoryId, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Kategori silindi');
          fetchCategories();
        } else {
          showNotification('error', result.message || 'Silme başarısız');
        }
      } catch (error) {
        console.error('Silme hatası:', error);
        showNotification('error', 'Silme işlemi sırasında hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormErrors({});
  };

  const handleAddNew = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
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

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Hızlı Satış Kategorileri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Perakende satış ekranındaki kategori sekmelerini yönetin</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={fetchCategories}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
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

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Grid className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {categories.filter(c => c.isActive).length}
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
                  {categories.filter(c => !c.isActive).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
            <input
              type="text"
              placeholder="Kategori ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            />
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
          {filteredCategories.map((category) => (
            <div 
              key={category.categoryId} 
              className="bg-white rounded border hover:shadow-sm transition-shadow p-4"
              style={{ borderLeftWidth: '4px', borderLeftColor: category.buttonColor || '#3B82F6' }}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center">
                  <div 
                    className="p-2 rounded-lg mr-2" 
                    style={{ backgroundColor: `${category.buttonColor}20` }}
                  >
                    <Tag className="w-4 h-4" style={{ color: category.buttonColor }} />
                  </div>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    category.isActive 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {category.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleEdit(category)}
                    disabled={isLoading}
                    className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                  >
                    <Edit className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDelete(category.categoryId)}
                    disabled={isLoading}
                    className="text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              
              <h3 className="font-medium text-gray-900 text-sm mb-2">
                {category.categoryName}
              </h3>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Sıra: {category.sortOrder || 0}</span>
                <span>{category.creationDate ? new Date(category.creationDate).toLocaleDateString('tr-TR') : ''}</span>
              </div>
            </div>
          ))}
        </div>

        {filteredCategories.length === 0 && (
          <div className="bg-white rounded border p-8 text-center">
            <Tag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Henüz kategori bulunmuyor</p>
            <button
              onClick={handleAddNew}
              className="mt-3 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 rounded-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Kategoriyi Ekle
            </button>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <QuickSaleCategoryModal
            open={isModalOpen}
            onClose={handleCloseModal}
            onSubmit={handleSubmit}
            initialData={editingCategory}
            loading={isLoading}
            errors={formErrors}
            companyId={user?.companyId || ''}
            branchId={user?.branchId || ''}
          />
        )}
      </div>
    </div>
  );
};

export default QuickSaleCategoryPage;






















