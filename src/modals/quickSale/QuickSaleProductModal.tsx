import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle, Package, Tag } from 'lucide-react';
import { QuickSaleProductRequestDto } from '../../types/quickSaleProduct';
import { QuickSaleCategoryResponseDto } from '../../types/quickSaleCategory';
import { StockCardResponseDto } from '../../types/stock';
import SearchableSelect from '../../components/form/SearchableSelect';

interface FormErrors {
  [key: string]: string;
}

interface QuickSaleProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: QuickSaleProductRequestDto) => void;
  loading: boolean;
  errors: FormErrors;
  companyId: string;
  categories: QuickSaleCategoryResponseDto[];
  stocks: StockCardResponseDto[];
}

const QuickSaleProductModal: React.FC<QuickSaleProductModalProps> = ({
  open,
  onClose,
  onSubmit,
  loading,
  errors,
  companyId,
  categories,
  stocks,
}) => {
  const [formData, setFormData] = useState<QuickSaleProductRequestDto>({
    companyId: companyId,
    categoryId: '',
    stockCardId: '',
    customLabel: '',
    buttonColor: '',
    sortOrder: 0,
  });

  useEffect(() => {
    if (open) {
      setFormData({
        companyId: companyId,
        categoryId: categories.length > 0 ? categories[0].categoryId : '',
        stockCardId: '',
        customLabel: '',
        buttonColor: '',
        sortOrder: 0,
      });
    }
  }, [open, companyId, categories]);

  const handleChange = (name: keyof QuickSaleProductRequestDto, value: string | number) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!open) return null;

  const colorOptions = [
    { value: '', label: 'Varsayılan', class: 'bg-gray-300' },
    { value: '#3B82F6', label: 'Mavi', class: 'bg-blue-500' },
    { value: '#10B981', label: 'Yeşil', class: 'bg-green-500' },
    { value: '#F59E0B', label: 'Turuncu', class: 'bg-orange-500' },
    { value: '#EF4444', label: 'Kırmızı', class: 'bg-red-500' },
    { value: '#8B5CF6', label: 'Mor', class: 'bg-purple-500' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full md:w-[600px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex-shrink-0 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-slate-100">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-600 rounded-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Ürün Butonu Ekle
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Kategoriye ürün kısayolu ekleyin
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Kategori ve Ürün Seçimi */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Tag className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Kategori ve Ürün</h4>
                </div>
                
                <div className="space-y-4">
                  {/* Kategori Seçimi */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Kategori <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => handleChange('categoryId', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                        errors.categoryId ? 'border-red-300' : 'border-gray-200'
                      }`}
                      required
                    >
                      <option value="">Kategori Seçiniz</option>
                      {categories.filter(c => c.isActive).map(cat => (
                        <option key={cat.categoryId} value={cat.categoryId}>
                          {cat.categoryName}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.categoryId}
                      </div>
                    )}
                  </div>

                  {/* Ürün Seçimi */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Ürün <span className="text-red-500">*</span>
                    </label>
                    <SearchableSelect
                      options={stocks.filter(s => s.isActive).map(stock => ({ 
                        value: stock.stockId, 
                        label: `${stock.stockCode} - ${stock.stockName}` 
                      }))}
                      value={formData.stockCardId}
                      onChange={val => handleChange('stockCardId', val)}
                      placeholder="Ürün Seçiniz"
                      helperText="En az 2 harf ile arayabilirsiniz"
                    />
                    {errors.stockCardId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.stockCardId}
                      </div>
                    )}
                  </div>

                  {/* Özel Etiket */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Özel Etiket (Opsiyonel)
                    </label>
                    <input
                      type="text"
                      value={formData.customLabel || ''}
                      onChange={(e) => handleChange('customLabel', e.target.value)}
                      placeholder="Butonda görünecek özel isim"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Boş bırakılırsa ürün adı kullanılır
                    </p>
                  </div>
                </div>
              </div>

              {/* Buton Görünümü */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Package className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Buton Görünümü</h4>
                </div>

                <div className="space-y-4">
                  {/* Buton Rengi */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Buton Rengi (Opsiyonel)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {colorOptions.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => handleChange('buttonColor', color.value)}
                          className={`relative h-12 rounded-lg border-2 transition-all ${
                            formData.buttonColor === color.value
                              ? 'border-slate-600 ring-2 ring-slate-200'
                              : 'border-gray-200 hover:border-gray-300'
                          } ${color.class}`}
                        >
                          {formData.buttonColor === color.value && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                                <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
                              </div>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Boş bırakılırsa kategori rengi kullanılır
                    </p>
                  </div>

                  {/* Sıra Numarası */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Sıra Numarası
                    </label>
                    <input
                      type="number"
                      value={formData.sortOrder}
                      onChange={(e) => handleChange('sortOrder', Number(e.target.value))}
                      min="0"
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Kategori içindeki görünme sırası
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 border-t border-gray-200 bg-gray-50 p-4">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-600 border border-transparent rounded-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Ekleniyor...' : 'Ekle'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuickSaleProductModal;






















