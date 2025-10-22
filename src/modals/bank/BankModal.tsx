import React from 'react';
import { X, Save, AlertCircle, Building2, Hash } from 'lucide-react';
import { BankResponseDto, BankRequestDto } from '../../types/bank';
import { BankCityResponseDto } from '../../types/bankCity';

interface FormErrors {
  [key: string]: string;
}

interface BankModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: BankRequestDto) => void;
  initialData: BankResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  bankCities: BankCityResponseDto[];
}

const BankModal: React.FC<BankModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  bankCities
}) => {
  console.log('BankModal - bankCities:', bankCities);
  
  const [formData, setFormData] = React.useState<BankRequestDto>({
    bankCode: '',
    bankName: '',
    bankbranchCode: '',
    bankbranchName: '',
    bankcityCode: '',
    isActive: true,
    companyId: 'YOUR_COMPANY_ID',
    branchId: 'YOUR_BRANCH_ID',
    subMenuId: undefined,
    bankCityId: undefined,
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        bankCode: initialData.bankCode,
        bankName: initialData.bankName,
        bankbranchCode: initialData.bankbranchCode,
        bankbranchName: initialData.bankbranchName,
        bankcityCode: initialData.bankcityCode,
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        subMenuId: initialData.subMenuId || undefined,
        bankCityId: initialData.bankCityId || undefined,
      });
    } else {
      setFormData({
        bankCode: '',
        bankName: '',
        bankbranchCode: '',
        bankbranchName: '',
        bankcityCode: '',
        isActive: true,
        companyId: 'YOUR_COMPANY_ID',
        branchId: 'YOUR_BRANCH_ID',
        subMenuId: undefined,
        bankCityId: undefined,
      });
    }
  }, [initialData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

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
                  <Building2 className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Banka Düzenle' : 'Yeni Banka Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Banka bilgilerini güncelleyin' : 'Yeni banka oluşturun'}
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
              {/* Bank Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Building2 className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Banka Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Banka Kodu */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Banka Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Hash className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="bankCode"
                        value={formData.bankCode}
                        onChange={handleChange}
                        placeholder="BANK001"
                        className={`w-full border rounded-lg pl-10 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.bankCode ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.bankCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.bankCode}
                      </div>
                    )}
                  </div>

                  {/* Banka Adı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Banka Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleChange}
                        placeholder="Türkiye İş Bankası"
                        className={`w-full border rounded-lg pl-10 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.bankName ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.bankName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.bankName}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Banka Şube Kodu */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Banka Şube Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Hash className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="bankbranchCode"
                        value={formData.bankbranchCode}
                        onChange={handleChange}
                        placeholder="SUBE001"
                        className={`w-full border rounded-lg pl-10 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.bankbranchCode ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.bankbranchCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.bankbranchCode}
                      </div>
                    )}
                  </div>

                  {/* Banka Şube Adı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Banka Şube Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="bankbranchName"
                        value={formData.bankbranchName}
                        onChange={handleChange}
                        placeholder="Kadıköy Şubesi"
                        className={`w-full border rounded-lg pl-10 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.bankbranchName ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.bankbranchName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.bankbranchName}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Banka Şehir Kodu */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Banka Şehir Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Hash className="w-4 h-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="bankcityCode"
                        value={formData.bankcityCode}
                        onChange={handleChange}
                        placeholder="34"
                        className={`w-full border rounded-lg pl-10 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.bankcityCode ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.bankcityCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.bankcityCode}
                      </div>
                    )}
                  </div>

                  {/* Banka Şehir */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Banka Şehir
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="w-4 h-4 text-gray-400" />
                      </div>
                      <select
                        name="bankCityId"
                        value={formData.bankCityId || ''}
                        onChange={handleChange}
                        className={`w-full border rounded-lg pl-10 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.bankCityId ? 'border-red-300' : 'border-gray-200'
                        }`}
                      >
                        <option value="">Şehir Seçin (Opsiyonel)</option>
                        {bankCities && bankCities.length > 0 ? (
                          bankCities.map(city => (
                            <option key={city.cityId} value={city.cityId}>{city.cityName}</option>
                          ))
                        ) : (
                          <option disabled>Şehir yükleniyor...</option>
                        )}
                      </select>
                    </div>
                    {errors.bankCityId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.bankCityId}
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
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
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

export default BankModal;
