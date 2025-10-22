import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, Building2, Hash, Banknote, User } from 'lucide-react';
import { BankAccountRequestDto, BankAccountResponseDto } from '../../types/bankAccount';

interface FormErrors {
  [key: string]: string;
}

interface BankAccountCardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: BankAccountRequestDto) => void;
  initialData: BankAccountResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  banks: { id: string; name: string; code: string }[];
}

const BankAccountCardModal: React.FC<BankAccountCardModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  banks
}) => {
  console.log('BankAccountCardModal - banks:', banks);
  
  const [formData, setFormData] = useState<BankAccountRequestDto>({
    bankaccountCode: '',
    bankaccountName: '',
    bankaccounNumber: '',
    bankaccounIban: '',
    bankaccounSwift: '',
    bankaccountcustomerNumber: '',
    bankaccountCurrency: '',
    isActive: true,
    bankId: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        bankaccountCode: initialData.bankaccountCode,
        bankaccountName: initialData.bankaccountName,
        bankaccounNumber: initialData.bankaccounNumber,
        bankaccounIban: initialData.bankaccounIban,
        bankaccounSwift: initialData.bankaccounSwift,
        bankaccountcustomerNumber: initialData.bankaccountcustomerNumber,
        bankaccountCurrency: initialData.bankaccountCurrency,
        isActive: initialData.isActive,
        bankId: initialData.bankId,
        companyId: initialData.companyId, // Include if needed for submission, even if not displayed
        branchId: initialData.branchId,   // Include if needed for submission, even if not displayed
        subMenuId: initialData.subMenuId, // Include if needed for submission, even if not displayed
      });
    } else {
      setFormData({
        bankaccountCode: '',
        bankaccountName: '',
        bankaccounNumber: '',
        bankaccounIban: '',
        bankaccounSwift: '',
        bankaccountcustomerNumber: '',
        bankaccountCurrency: '',
        isActive: true,
        bankId: '',
        companyId: '',
        branchId: '',
        subMenuId: '',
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
                <Banknote className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Banka Hesap Kartı Düzenle' : 'Yeni Banka Hesap Kartı'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Banka hesap kartı bilgilerini güncelleyin' : 'Yeni banka hesap kartı oluşturun'}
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
            {/* Bank Account Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Banknote className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Banka Hesap Kartı Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="bankId" className="block text-xs font-medium text-gray-700 mb-1">
                    Banka <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      id="bankId"
                      name="bankId"
                      value={formData.bankId}
                      onChange={handleChange}
                      disabled={loading}
                      className="w-full pl-10 pr-3 py-2 border rounded-md shadow-sm text-sm placeholder-gray-400 focus:outline-none focus:ring-1 border-gray-300 focus:ring-slate-500 focus:border-slate-500"
                    >
                      <option value="">Banka Seçiniz</option>
                      {banks.map(bank => (
                        <option key={bank.id} value={bank.id}>{bank.code} - {bank.name}</option>
                      ))}
                    </select>
                  </div>
                  {errors.bankId && <p className="mt-1 text-xs text-red-600">{errors.bankId}</p>}
                </div>

                {/* Hesap Kodu */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Hesap Kodu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccountCode"
                      value={formData.bankaccountCode}
                      onChange={handleChange}
                      placeholder="TR001"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccountCode && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccountCode}</p>}
                </div>

                {/* Hesap Adı */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Hesap Adı <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccountName"
                      value={formData.bankaccountName}
                      onChange={handleChange}
                      placeholder="Ana Hesap"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccountName && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccountName}</p>}
                </div>

                {/* Hesap Numarası */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Hesap Numarası <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccounNumber"
                      value={formData.bankaccounNumber}
                      onChange={handleChange}
                      placeholder="123456789"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccounNumber && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccounNumber}</p>}
                </div>

                {/* IBAN */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    IBAN <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccounIban"
                      value={formData.bankaccounIban}
                      onChange={handleChange}
                      placeholder="TRXX XXXX XXXX XXXX XXXX XXXX"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccounIban && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccounIban}</p>}
                </div>

                {/* SWIFT Kodu */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    SWIFT Kodu
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccounSwift"
                      value={formData.bankaccounSwift}
                      onChange={handleChange}
                      placeholder="XXXXXXXXXXX"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccounSwift && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccounSwift}</p>}
                </div>

                {/* Müşteri Numarası */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Müşteri Numarası
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccountcustomerNumber"
                      value={formData.bankaccountcustomerNumber}
                      onChange={handleChange}
                      placeholder="987654321"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccountcustomerNumber && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccountcustomerNumber}</p>}
                </div>

                {/* Para Birimi */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Para Birimi <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Banknote className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="bankaccountCurrency"
                      value={formData.bankaccountCurrency}
                      onChange={handleChange}
                      placeholder="TL, USD, EUR"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 border-gray-200 focus:ring-slate-500 focus:border-slate-500"
                    />
                  </div>
                  {errors.bankaccountCurrency && <p className="mt-1 text-xs text-red-600 flex items-center"><AlertCircle className="w-3 h-3 mr-1" />{errors.bankaccountCurrency}</p>}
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
                <p className="text-xs text-gray-500 mt-2">Pasif banka hesapları sistem içinde kullanılamaz</p>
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

export default BankAccountCardModal;



