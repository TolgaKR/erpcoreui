import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Trash2, Package, AlertCircle, CheckCircle, RefreshCw, Grid, Tag
} from 'lucide-react';
import { 
  addQuickSaleProduct, 
  removeQuickSaleProduct,
  getQuickSaleProductsByCategory
} from '../../services/quickSaleProductService';
import { getQuickSaleCategoriesByBranch } from '../../services/quickSaleCategoryService';
import { getAllStockCards } from '../../services/stockService';
import { QuickSaleProductResponseDto, QuickSaleProductRequestDto } from '../../types/quickSaleProduct';
import { QuickSaleCategoryResponseDto } from '../../types/quickSaleCategory';
import { StockCardResponseDto } from '../../types/stock';
import { useAuth } from '../../context';
import QuickSaleProductModal from '../../modals/quickSale/QuickSaleProductModal';

interface FormErrors {
  [key: string]: string;
}

const QuickSaleProductPage: React.FC = () => {
  const [products, setProducts] = useState<QuickSaleProductResponseDto[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<QuickSaleProductResponseDto[]>([]);
  const [categories, setCategories] = useState<QuickSaleCategoryResponseDto[]>([]);
  const [stocks, setStocks] = useState<StockCardResponseDto[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { user } = useAuth();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchCategories = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) return;

    try {
      const result = await getQuickSaleCategoriesByBranch(user.companyId, user.branchId);
      if (result.ok) {
        setCategories(result.data.filter(c => c.isActive));
        if (result.data.length > 0 && !selectedCategory) {
          setSelectedCategory(result.data[0].categoryId);
        }
      }
    } catch (error) {
      console.error('Kategori fetch hatası:', error);
    }
  }, [user?.companyId, user?.branchId, selectedCategory]);

  const fetchStocks = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) return;

    try {
      const result = await getAllStockCards(user.companyId, user.branchId);
      if (result.ok) {
        setStocks(result.data.filter(s => s.isActive));
      }
    } catch (error) {
      console.error('Stok fetch hatası:', error);
    }
  }, [user?.companyId, user?.branchId]);

  const fetchProducts = useCallback(async () => {
    if (!selectedCategory || !user?.companyId) return;

    setIsLoading(true);
    try {
      const result = await getQuickSaleProductsByCategory(selectedCategory, user.companyId);
      
      if (result.ok) {
        setProducts(result.data);
        showNotification('success', `${result.data.length} ürün yüklendi`);
      } else {
        showNotification('error', result.message || 'Ürünler yüklenemedi');
      }
    } catch (error) {
      console.error('Ürün fetch hatası:', error);
      showNotification('error', 'Ürünler yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, user?.companyId, showNotification]);

  useEffect(() => {
    fetchCategories();
    fetchStocks();
  }, [fetchCategories, fetchStocks]);

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts();
    }
  }, [selectedCategory, fetchProducts]);

  useEffect(() => {
    const filtered = products.filter(prod =>
      (prod.stockName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       prod.customLabel?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  const handleSubmit = async (formData: QuickSaleProductRequestDto) => {
    setIsLoading(true);
    setFormErrors({});
    
    try {
      const result = await addQuickSaleProduct(formData, user?.companyId, user?.id);

      if (result.ok) {
        showNotification('success', 'Ürün butonu eklendi');
        fetchProducts();
        handleCloseModal();
      } else {
        showNotification('error', result.message || 'İşlem başarısız');
      }
    } catch (error) {
      console.error('Ürün ekleme hatası:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (mappingId: string) => {
    const product = products.find(p => p.mappingId === mappingId);
    if (!product) return;

    if (window.confirm(`"${product.customLabel || product.stockName}" butonunu silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await removeQuickSaleProduct(mappingId, user?.companyId, user?.id);
        if (result.ok) {
          showNotification('success', 'Ürün butonu silindi');
          fetchProducts();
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
    setFormErrors({});
  };

  const handleAddNew = () => {
    if (!selectedCategory) {
      showNotification('error', 'Önce bir kategori seçiniz');
      return;
    }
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
              <h1 className="text-lg font-semibold text-gray-900">Hızlı Satış Ürün Butonları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Kategorilere ürün kısayolu ekleyin</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={fetchProducts}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <button
                onClick={handleAddNew}
                disabled={isLoading || !selectedCategory}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Ürün Butonu Ekle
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
                <p className="text-xs text-gray-600">Kategori</p>
                <p className="text-lg font-semibold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <Package className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Ürün Butonu</p>
                <p className="text-lg font-semibold text-gray-900">{products.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-blue-100 rounded mr-3">
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Stok</p>
                <p className="text-lg font-semibold text-gray-900">{stocks.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Kategori Seçiniz</option>
              {categories.map(cat => (
                <option key={cat.categoryId} value={cat.categoryId}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Ürün ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {selectedCategory ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mb-4">
            {filteredProducts.map((product) => {
              const category = categories.find(c => c.categoryId === product.categoryId);
              const buttonColor = product.buttonColor || category?.buttonColor || '#3B82F6';
              
              return (
                <div 
                  key={product.mappingId} 
                  className="relative bg-white rounded-lg border hover:shadow-md transition-all p-4 group"
                  style={{ 
                    borderColor: buttonColor,
                    borderWidth: '2px'
                  }}
                >
                  <button
                    onClick={() => handleDelete(product.mappingId)}
                    disabled={isLoading}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  
                  <div 
                    className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center"
                    style={{ 
                      backgroundColor: `${buttonColor}20`,
                    }}
                  >
                    <Package className="w-8 h-8" style={{ color: buttonColor }} />
                  </div>

                  <h3 className="font-medium text-gray-900 text-xs text-center mb-1 line-clamp-2">
                    {product.customLabel || product.stockName}
                  </h3>

                  {product.price && (
                    <p className="text-xs text-gray-500 text-center font-semibold">
                      {product.price.toFixed(2)} TL
                    </p>
                  )}

                  {product.unitName && (
                    <p className="text-xs text-gray-400 text-center">
                      {product.unitName}
                    </p>
                  )}

                  <div className="text-xs text-gray-400 text-center mt-2">
                    Sıra: {product.sortOrder || 0}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded border p-8 text-center">
            <Tag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Lütfen bir kategori seçiniz</p>
          </div>
        )}

        {selectedCategory && filteredProducts.length === 0 && (
          <div className="bg-white rounded border p-8 text-center">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Bu kategoride henüz ürün yok</p>
            <button
              onClick={handleAddNew}
              className="mt-3 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 rounded-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Ürünü Ekle
            </button>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <QuickSaleProductModal
            open={isModalOpen}
            onClose={handleCloseModal}
            onSubmit={handleSubmit}
            loading={isLoading}
            errors={formErrors}
            companyId={user?.companyId || ''}
            categories={categories}
            stocks={stocks}
          />
        )}
      </div>
    </div>
  );
};

export default QuickSaleProductPage;






















