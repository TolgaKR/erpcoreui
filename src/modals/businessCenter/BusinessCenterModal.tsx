import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, AlertCircle, Building2, Hash } from 'lucide-react';
import { BusinessCenterRequestDto, BusinessCenterResponseDto } from '../../types/businessCenter';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

interface BusinessCenterModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: BusinessCenterRequestDto) => void;
  initialData: BusinessCenterResponseDto | null;
  loading: boolean;
  errors: FormErrors;
}

const BusinessCenterModal: React.FC<BusinessCenterModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors
}) => {
  const { user } = useAuth();

  const [formData, setFormData] = useState<BusinessCenterRequestDto>({
    businessCenterCode: '',
    businessCenterName: '',
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        businessCenterCode: initialData.businessCenterCode,
        businessCenterName: initialData.businessCenterName,
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId
      });
    } else {
      setFormData({
        businessCenterCode: '',
        businessCenterName: '',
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

  const handleInputChange = useCallback((name: keyof BusinessCenterRequestDto, value: string) => {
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
                <Building2 className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'İş Merkezi Düzenle' : 'Yeni İş Merkezi'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'İş merkezi bilgilerini güncelleyin' : 'Yeni iş merkezi oluşturun'}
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
            {/* Business Center Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Building2 className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">İş Merkezi Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* İş Merkezi Kodu */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    İş Merkezi Kodu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <Hash className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={formData.businessCenterCode}
                      onChange={(e) => handleInputChange('businessCenterCode', e.target.value)}
                      placeholder="IM-001"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                  </div>
                  {errors['businessCenterCode'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['businessCenterCode']}
                    </div>
                  )}
                </div>

                {/* İş Merkezi Adı */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    İş Merkezi Adı <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={formData.businessCenterName}
                      onChange={(e) => handleInputChange('businessCenterName', e.target.value)}
                      placeholder="Merkez İş Merkezi"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                  </div>
                  {errors['businessCenterName'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['businessCenterName']}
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
                <p className="text-xs text-gray-500 mt-2">Pasif iş merkezleri sistem içinde kullanılamaz</p>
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

export default BusinessCenterModal;
