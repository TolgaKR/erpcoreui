import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, AlertCircle, Hash, Warehouse } from 'lucide-react';
import { WarehouseTypeRequestDto, WarehouseTypeResponseDto } from '../../types/warehouseType';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

interface WarehouseTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: WarehouseTypeRequestDto) => void;
  initialData: WarehouseTypeResponseDto | null;
  loading: boolean;
  errors: FormErrors;
}

const WarehouseTypeModal: React.FC<WarehouseTypeModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors
}) => {
  const { user } = useAuth();

  const [formData, setFormData] = useState<WarehouseTypeRequestDto>({
    typeCode: '',
    typeName: '',
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        typeCode: initialData.typeCode,
        typeName: initialData.typeName,
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId
      });
    } else {
      setFormData({
        typeCode: '',
        typeName: '',
        isActive: true,
        companyId: user?.companyId || '',
        branchId: user?.branchId || ''
      });
    }
  }, [initialData, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleInputChange = useCallback((name: keyof WarehouseTypeRequestDto, value: string) => {
    setFormData(prev => ({...prev, [name]: value}));
  }, []);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-label="Kapat"
      />
      
      {/* Slide Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Warehouse className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Depo Tipi Düzenle' : 'Yeni Depo Tipi'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Depo tipi bilgilerini güncelleyin' : 'Yeni depo tipi oluşturun'}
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
            {/* Warehouse Type Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Warehouse className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Depo Tipi Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Depo Tipi Kodu */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Depo Tipi Kodu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <Hash className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={formData.typeCode}
                      onChange={(e) => handleInputChange('typeCode', e.target.value)}
                      placeholder="DPT-001"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                  </div>
                  {errors['typeCode'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['typeCode']}
                    </div>
                  )}
                </div>

                {/* Depo Tipi Adı */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Depo Tipi Adı <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <Warehouse className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={formData.typeName}
                      onChange={(e) => handleInputChange('typeName', e.target.value)}
                      placeholder="Merkez Depo"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                  </div>
                  {errors['typeName'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['typeName']}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Hash className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Durum Ayarları</h4>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">
                  Durum <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.isActive.toString()}
                  onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                >
                  <option value="true">Aktif</option>
                  <option value="false">Pasif</option>
                </select>
                <p className="text-xs text-gray-500 mt-2">Pasif depo tipleri sistem içinde kullanılamaz</p>
              </div>
            </div>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              İptal
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              {loading && (
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
              )}
              <Save className="w-3 h-3 mr-1" />
              {initialData ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default WarehouseTypeModal;
