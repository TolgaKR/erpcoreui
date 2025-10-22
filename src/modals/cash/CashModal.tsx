import React from 'react';
import { X, Save, AlertCircle, Wallet, Building2, Hash } from 'lucide-react';
import { CashResponseDto, CashRequestDto } from '../../types/cash';
import { CashTypeResponseDto } from '../../types/cashType';

interface FormErrors {
  [key: string]: string;
}

interface CashModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: CashRequestDto) => void;
  initialData: CashResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  cashTypes: CashTypeResponseDto[];
}

const CashModal: React.FC<CashModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  cashTypes,
}) => {
  const [formData, setFormData] = React.useState<CashRequestDto>({
    cashCode: '',
    cashName: '',
    isActive: true,
    companyId: 'YOUR_COMPANY_ID',
    branchId: 'YOUR_BRANCH_ID',
    cashTypeId: '',
    subMenuId: undefined,
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        cashCode: initialData.cashCode,
        cashName: initialData.cashName,
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        cashTypeId: initialData.cashTypeId,
        subMenuId: initialData.subMenuId || undefined,
      });
    } else {
      setFormData({
        cashCode: '',
        cashName: '',
        isActive: true,
        companyId: 'YOUR_COMPANY_ID',
        branchId: 'YOUR_BRANCH_ID',
        cashTypeId: '',
        subMenuId: undefined,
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
                  <Wallet className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Kasa Kartı Düzenle' : 'Yeni Kasa Kartı Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Kasa kartı bilgilerini güncelleyin' : 'Yeni kasa kartı oluşturun'}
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
              {/* Cash Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Wallet className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Kasa Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Kasa Kodu */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Kasa Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="cashCode"
                        value={formData.cashCode}
                        onChange={handleChange}
                        placeholder="KASA001"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.cashCode ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.cashCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.cashCode}
                      </div>
                    )}
                  </div>

                  {/* Kasa Adı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Kasa Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="cashName"
                        value={formData.cashName}
                        onChange={handleChange}
                        placeholder="Merkez Kasa"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.cashName ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.cashName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.cashName}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Kasa Tipi */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Kasa Tipi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Wallet className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        name="cashTypeId"
                        value={formData.cashTypeId}
                        onChange={handleChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.cashTypeId ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      >
                        <option value="">Seçiniz...</option>
                        {cashTypes.map(type => (
                          <option key={type.cashTypeId} value={type.cashTypeId}>{type.typeName}</option>
                        ))}
                      </select>
                    </div>
                    {errors.cashTypeId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.cashTypeId}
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

export default CashModal;






