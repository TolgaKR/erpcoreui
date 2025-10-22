import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, AlertCircle, User, Hash, Building2, Users } from 'lucide-react';
import { AccountResponseDto, AccountRequestDto } from '../../types/account';
import { AccountMainGroupResponseDto } from '../../types/accountMainGroup';
import { AccountTaxOfficeResponseDto } from '../../types/accountTaxOffice';

interface FormErrors {
  [key: string]: string;
}

interface AccountNewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: AccountRequestDto) => void;
  initialData: AccountResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  mainGroups: AccountMainGroupResponseDto[];
  taxOffices: AccountTaxOfficeResponseDto[];
}

const AccountNewModal: React.FC<AccountNewModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  mainGroups,
  taxOffices,
}) => {
  const [formData, setFormData] = useState<AccountRequestDto>({
    accountCode: '',
    accountName: '',
    accountSurname: '',
    taxofficeNumber: '',
    isActive: true,
    companyId: 'YOUR_COMPANY_ID',
    branchId: 'YOUR_BRANCH_ID',
    subMenuId: '',
    mainGroupId: '',
    taxOfficeId: '',
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({
          accountCode: initialData.accountCode || '',
          accountName: initialData.accountName || '',
          accountSurname: initialData.accountSurname || '',
          taxofficeNumber: initialData.taxofficeNumber || '',
          isActive: initialData.isActive,
          companyId: initialData.companyId || 'YOUR_COMPANY_ID',
          branchId: initialData.branchId || 'YOUR_BRANCH_ID',
          subMenuId: initialData.subMenuId || '',
          mainGroupId: initialData.mainGroupId || '',
          taxOfficeId: initialData.taxOfficeId || '',
        });
      } else {
        setFormData({
          accountCode: '',
          accountName: '',
          accountSurname: '',
          taxofficeNumber: '',
          isActive: true,
          companyId: 'YOUR_COMPANY_ID',
          branchId: 'YOUR_BRANCH_ID',
          subMenuId: '',
          mainGroupId: '',
          taxOfficeId: '',
        });
      }
    }
  }, [open, initialData]);

  const handleInputChange = useCallback((field: keyof AccountRequestDto, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
        aria-label="Kapat"
      />

      {/* Slide Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl rounded-l-lg transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Cari Kartı Düzenle' : 'Yeni Cari Kartı Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Cari kartı bilgilerini güncelleyin' : 'Yeni cari kartı oluşturun'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Account Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Cari Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Cari Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Hash className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={formData.accountCode}
                        onChange={(e) => handleInputChange('accountCode', e.target.value)}
                        placeholder="CARI001"
                        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors pl-10 ${errors.accountCode ? 'border-red-300' : 'border-gray-200'}`}
                        required
                      />
                    </div>
                    {errors.accountCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.accountCode}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Cari Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={formData.accountName}
                        onChange={(e) => handleInputChange('accountName', e.target.value)}
                        placeholder="Ahmet"
                        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors pl-10 ${errors.accountName ? 'border-red-300' : 'border-gray-200'}`}
                        required
                      />
                    </div>
                    {errors.accountName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.accountName}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Cari Soyadı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={formData.accountSurname}
                        onChange={(e) => handleInputChange('accountSurname', e.target.value)}
                        placeholder="Yılmaz"
                        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors pl-10 ${errors.accountSurname ? 'border-red-300' : 'border-gray-200'}`}
                        required
                      />
                    </div>
                    {errors.accountSurname && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.accountSurname}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Vergi Dairesi Numarası (Opsiyonel)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Hash className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={formData.taxofficeNumber}
                        onChange={(e) => handleInputChange('taxofficeNumber', e.target.value)}
                        placeholder="1234567890"
                        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors pl-10 ${errors.taxofficeNumber ? 'border-red-300' : 'border-gray-200'}`}
                      />
                    </div>
                    {errors.taxofficeNumber && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.taxofficeNumber}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Ana Grup (Opsiyonel)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Users className="w-4 h-4 text-gray-400" />
                      </div>
                      <select
                        value={formData.mainGroupId}
                        onChange={(e) => handleInputChange('mainGroupId', e.target.value)}
                        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors pl-10 ${errors.mainGroupId ? 'border-red-300' : 'border-gray-200'}`}
                      >
                        <option value="">Seçiniz...</option>
                        {mainGroups.map(group => (
                          <option key={group.mainGroupId} value={group.mainGroupId}>{group.mainGroupName}</option>
                        ))}
                      </select>
                    </div>
                    {errors.mainGroupId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.mainGroupId}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Vergi Dairesi (Opsiyonel)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="w-4 h-4 text-gray-400" />
                      </div>
                      <select
                        value={formData.taxOfficeId}
                        onChange={(e) => handleInputChange('taxOfficeId', e.target.value)}
                        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors pl-10 ${errors.taxOfficeId ? 'border-red-300' : 'border-gray-200'}`}
                      >
                        <option value="">Seçiniz...</option>
                        {taxOffices.map(office => (
                          <option key={office.taxOfficeId} value={office.taxOfficeId}>{office.taxOfficeName}</option>
                        ))}
                      </select>
                    </div>
                    {errors.taxOfficeId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.taxOfficeId}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Settings */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Hash className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Durum Ayarları</h4>
                </div>
                <div className="flex space-x-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-xs text-gray-700">Aktif</span>
                  </label>
                </div>
              </div>
            </form>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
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
      </div>
    </>
  );
};

export default AccountNewModal;















