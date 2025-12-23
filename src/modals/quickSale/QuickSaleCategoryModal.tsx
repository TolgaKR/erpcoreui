import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle, Tag } from 'lucide-react';
import { QuickSaleCategoryRequestDto, QuickSaleCategoryResponseDto } from '../../types/quickSaleCategory';

interface FormErrors {
  [key: string]: string;
}

interface QuickSaleCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: QuickSaleCategoryRequestDto) => void;
  initialData: QuickSaleCategoryResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  companyId: string;
  branchId: string;
}

const QuickSaleCategoryModal: React.FC<QuickSaleCategoryModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  companyId,
  branchId,
}) => {
  const [formData, setFormData] = useState<QuickSaleCategoryRequestDto>({
    companyId: companyId,
    branchId: branchId,
    categoryName: '',
    buttonColor: '#3B82F6',
    sortOrder: 0,
    isActive: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        companyId: companyId,
        branchId: branchId,
        categoryName: initialData.categoryName,
        buttonColor: initialData.buttonColor || '#3B82F6',
        sortOrder: initialData.sortOrder || 0,
        isActive: initialData.isActive !== false,
      });
    } else {
      setFormData({
        companyId: companyId,
        branchId: branchId,
        categoryName: '',
        buttonColor: '#3B82F6',
        sortOrder: 0,
        isActive: true,
      });
    }
  }, [initialData, open, companyId, branchId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!open) return null;

  const colorOptions = [
    { value: '#3B82F6', label: 'Mavi', class: 'bg-blue-500' },
    { value: '#10B981', label: 'Yeşil', class: 'bg-green-500' },
    { value: '#F59E0B', label: 'Turuncu', class: 'bg-orange-500' },
    { value: '#EF4444', label: 'Kırmızı', class: 'bg-red-500' },
    { value: '#8B5CF6', label: 'Mor', class: 'bg-purple-500' },
    { value: '#EC4899', label: 'Pembe', class: 'bg-pink-500' },
    { value: '#6366F1', label: 'İndigo', class: 'bg-indigo-500' },
    { value: '#14B8A6', label: 'Turkuaz', class: 'bg-teal-500' },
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
        className={`fixed right-0 top-0 h-full w-full md:w-[500px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex-shrink-0 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-slate-100">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-600 rounded-lg">
                  <Tag className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {initialData ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Hızlı satış kategorisi bilgilerini girin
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
              {/* Temel Bilgiler */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Tag className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Temel Bilgiler</h4>
                </div>
                
                <div className="space-y-4">
                  {/* Kategori Adı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Kategori Adı <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="categoryName"
                      value={formData.categoryName}
                      onChange={handleChange}
                      placeholder="Örn: İçecekler, Gıda, Temizlik"
                      className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                        errors.categoryName ? 'border-red-300' : 'border-gray-200'
                      }`}
                      required
                    />
                    {errors.categoryName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.categoryName}
                      </div>
                    )}
                  </div>

                  {/* Buton Rengi */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Buton Rengi
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {colorOptions.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, buttonColor: color.value }))}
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
                      Seçili Renk: {colorOptions.find(c => c.value === formData.buttonColor)?.label || 'Özel'}
                    </p>
                  </div>

                  {/* Sıra Numarası */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Sıra Numarası
                    </label>
                    <input
                      type="number"
                      name="sortOrder"
                      value={formData.sortOrder}
                      onChange={handleChange}
                      min="0"
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Kategorilerin ekranda görünme sırasını belirler
                    </p>
                  </div>

                  {/* Durum */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                      className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                    />
                    <label className="text-xs text-gray-700">Aktif</label>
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
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuickSaleCategoryModal;






















