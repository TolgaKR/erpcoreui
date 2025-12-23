import React, { useState, useEffect } from 'react';
import {
  X, Save, AlertCircle, Tag
} from 'lucide-react';
import {
  ServicePriceListRequestDto,
  ServicePriceListResponseDto
} from '../../types/servicePrice';

interface ServicePriceListModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ServicePriceListRequestDto) => Promise<void>;
  initialData: ServicePriceListResponseDto | null;
  loading: boolean;
  errors: { [key: string]: string };
  companyId: string;
}

const ServicePriceListModal: React.FC<ServicePriceListModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  companyId,
}) => {
  const initialFormData = React.useMemo(() => ({
    priceListCode: '',
    priceListName: '',
    isTaxIncluded: false,
    isActive: true,
    companyId: companyId,
    branchId: '',
  }), [companyId]);
  const [formData, setFormData] = useState<ServicePriceListRequestDto>(initialFormData);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        companyId: initialData.companyId || companyId,
        branchId: initialData.branchId || '',
        priceDefinitions: initialData.priceDefinitions?.map(def => ({
          priceDefId: def.priceDefId,
          serviceCardId: def.serviceCardId,
          priceListId: def.priceListId || '',
          unitId: def.unitId || '',
          currencyId: def.currencyId || '',
          price: def.price,
          order: def.order,
          isActive: def.isActive,
        })) || [],
      });
    } else {
      setFormData(initialFormData);
    }
  }, [initialData, companyId, initialFormData]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    try {
      await onSubmit({ ...formData, companyId });
      onClose(); // sadece başarılıysa kapat
    } catch {
      // onSubmit içinde validation / request hatası varsa modal açık kalsın
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100000] flex justify-end bg-black/50 backdrop-blur-sm"
      tabIndex={-1}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-2xl h-full bg-white dark:bg-gray-900 shadow-2xl rounded-l-2xl flex flex-col transition-transform duration-300 ease-in-out animate-slide-in-right border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {initialData ? 'Fiyat Listesi Düzenle' : 'Yeni Fiyat Listesi'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <form onSubmit={handleFormSubmit} className="px-6 py-6 max-h-[calc(100vh-120px)] overflow-y-auto custom-scrollbar">
          <div className="space-y-6">
            {/* Fiyat Listesi Temel Bilgileri */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
              <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                <Tag className="w-4 h-4 mr-2" />
                Fiyat Listesi Bilgileri
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Fiyat Listesi Kodu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kod <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.priceListCode || ''}
                    onChange={(e) => setFormData({ ...formData, priceListCode: e.target.value })}
                    placeholder="Fiyat Listesi Kodu"
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${errors.priceListCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                  />
                  {errors.priceListCode && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.priceListCode}
                    </div>
                  )}
                </div>

                {/* Fiyat Listesi Adı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.priceListName || ''}
                    onChange={(e) => setFormData({ ...formData, priceListName: e.target.value })}
                    placeholder="Fiyat Listesi Adı"
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${errors.priceListName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                  />
                  {errors.priceListName && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.priceListName}
                    </div>
                  )}
                </div>

                {/* KDV Dahil */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    KDV Dahil <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.isTaxIncluded.toString()}
                    onChange={(e) => setFormData({ ...formData, isTaxIncluded: e.target.value === 'true' })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                  >
                    <option value="true">Evet</option>
                    <option value="false">Hayır</option>
                  </select>
                </div>

                {/* Aktiflik Durumu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durum <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.isActive.toString()}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'true' })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
              </div>
            </div>
            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-6 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                <Save className="w-4 h-4 mr-2" />
                {initialData ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </div>
        </form>
      </div>
      
      
    </div>
    
  );
};

export default ServicePriceListModal;
