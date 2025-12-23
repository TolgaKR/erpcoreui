import React, { useState, useEffect } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { StockCategoryRequestDto, StockCategoryResponseDto } from '../../types/stockCategory';

interface FormErrors {
  [key: string]: string;
}

interface StockCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: StockCategoryRequestDto) => void;
  initialData?: StockCategoryResponseDto | null;
  loading?: boolean;
  errors?: FormErrors;
  companyId: string;
  branchId: string;
}

const StockCategoryModal: React.FC<StockCategoryModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  companyId,
  branchId
}) => {
  const [categoryCode, setCategoryCode] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Reset form when modal opens/closes or initial data changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setCategoryCode(initialData.categoryCode || '');
        setCategoryName(initialData.categoryName || '');
        setIsActive(initialData.isActive !== undefined ? initialData.isActive : true);
      } else {
        setCategoryCode('');
        setCategoryName('');
        setIsActive(true);
      }
      setFormErrors({});
    }
  }, [open, initialData]);

  // Validation
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!categoryCode.trim()) {
      errors.categoryCode = 'Kategori kodu gereklidir';
    }
    if (!categoryName.trim()) {
      errors.categoryName = 'Kategori adı gereklidir';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const formData: StockCategoryRequestDto = {
      categoryCode: categoryCode.trim(),
      categoryName: categoryName.trim(),
      isActive,
      stockSubMainGroupId: '',
      companyId,
      branchId
    };

    onSubmit(formData);
  };

  const handleClose = () => {
    setFormErrors({});
    onClose();
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000]"
        onClick={handleClose}
        aria-label="Kapat"
      />
      
      {/* Slide Modal */}
      <div 
        className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {initialData ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {initialData ? 'Kategori bilgilerini güncelleyin' : 'Yeni kategori oluşturun'}
              </p>
            </div>
            <button
              onClick={handleClose}
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            
            {/* Category Information */}
            <div className="bg-gray-50 dark:bg-gray-900/40 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                Kategori Bilgileri
              </h4>
              
              <div className="space-y-4">
                {/* Kategori Kodu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kategori Kodu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={categoryCode}
                    onChange={(e) => setCategoryCode(e.target.value)}
                    placeholder="Örn: ELK001"
                    className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white ${
                      formErrors.categoryCode ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.categoryCode && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {formErrors.categoryCode}
                    </div>
                  )}
                  {!formErrors.categoryCode && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Benzersiz kategori kodu</p>
                  )}
                </div>

                {/* Kategori Adı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kategori Adı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Örn: Elektronik Ürünler"
                    className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white ${
                      formErrors.categoryName ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.categoryName && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {formErrors.categoryName}
                    </div>
                  )}
                  {!formErrors.categoryName && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Kategori açıklayıcı adı</p>
                  )}
                </div>

                {/* Active Status (moved here) */}
                <div className="pt-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Durum
                  </label>
                  <select
                    value={isActive ? 'ACTIVE' : 'INACTIVE'}
                    onChange={(e) => setIsActive(e.target.value === 'ACTIVE')}
                    disabled={loading}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-500 dark:border-gray-700 disabled:opacity-50"
                  >
                    <option value="ACTIVE">Aktif</option>
                    <option value="INACTIVE">Pasif</option>
                  </select>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Kategoriyi aktif veya pasif yapın
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-white dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                {initialData ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default StockCategoryModal;
