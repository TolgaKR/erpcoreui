import React, { useState, useEffect } from 'react';
import { X, ArrowDownCircle, FileText } from 'lucide-react';
import { IncomingTransferRequestDto, IncomingTransferResponseDto } from '../../types/incomingTransfer';
import { AccountResponseDto } from '../../types/account';
import { BankAccountResponseDto } from '../../types/bankAccount';
import { CurrencyResponseDto } from '../../types/currency';
import { BusinessCenterResponseDto } from '../../types/businessCenter';

interface IncomingTransferModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: IncomingTransferRequestDto) => void;
  initialData?: IncomingTransferResponseDto | null;
  loading?: boolean;
  errors?: { [key: string]: string };
  accounts: AccountResponseDto[];
  bankAccounts: BankAccountResponseDto[];
  currencies: CurrencyResponseDto[];
  businessCenters: BusinessCenterResponseDto[];
  companyId: string;
  branchId: string;
}

const IncomingTransferModal: React.FC<IncomingTransferModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {},
  accounts,
  bankAccounts,
  currencies,
  businessCenters,
  companyId,
  branchId,
}) => {
  const [formData, setFormData] = useState<IncomingTransferRequestDto>({
    companyId,
    branchId,
    accountId: '',
    bankAccountId: '',
    currencyId: '',
    amount: 0,
    date: new Date().toISOString().slice(0, 16),
    documentNo: '',
    description: '',
    businessCenterId: undefined,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        accountId: initialData.accountId,
        bankAccountId: initialData.bankAccountId,
        currencyId: initialData.currencyId,
        amount: initialData.amount,
        date: new Date(initialData.date).toISOString().slice(0, 16),
        documentNo: initialData.documentNo || '',
        description: initialData.description || '',
        businessCenterId: initialData.businessCenterId || undefined,
      });
    } else {
      setFormData({
        companyId,
        branchId,
        accountId: '',
        bankAccountId: '',
        currencyId: currencies.find(c => c.currencyCode === 'TRY')?.currencyId || '',
        amount: 0,
        date: new Date().toISOString().slice(0, 16),
        documentNo: '',
        description: '',
        businessCenterId: undefined,
      });
    }
  }, [initialData, companyId, branchId, currencies, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // Boş string'i undefined'a çevir
    const finalValue = value === '' ? undefined : value;
    setFormData(prev => ({
      ...prev,
      [name]: finalValue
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
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-[100000]"
        onClick={onClose}
      />

      {/* Drawer - Kompakt boyutlar */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-[85%] md:w-[600px] lg:w-[680px] xl:w-[720px] bg-white dark:bg-gray-800 shadow-2xl z-[100001] transform transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        {/* Header - Kompakt */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-5 py-3 flex items-center justify-between z-10 shadow-md">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-white/10 backdrop-blur-sm rounded-lg">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {initialData ? 'Gelen Havale Düzenle' : 'Yeni Gelen Havale'}
              </h3>
              <p className="text-xs text-slate-200">
                Gelen havale bilgilerini girin
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-1.5 hover:bg-white/10 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form - Kompakt padding */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
          {/* Başlık Bilgileri */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 flex items-center uppercase tracking-wide">
              <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Havale Bilgileri
            </h4>
            <div className="space-y-3">
              {/* Cari Hesap - Müşteri */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cari Hesap (Kimden?) <span className="text-red-500">*</span>
                </label>
                <select
                  name="accountId"
                  value={formData.accountId}
                  onChange={handleChange}
                  required
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">Cari Hesap Seçin...</option>
                  {accounts.map(account => (
                    <option key={account.accountId} value={account.accountId}>
                      {account.accountCode} - {account.accountName} {account.accountSurname}
                    </option>
                  ))}
                </select>
                {errors.accountId && <p className="mt-1 text-xs text-red-600">{errors.accountId}</p>}
              </div>

              {/* Banka Hesabı */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Banka Hesabımız <span className="text-red-500">*</span>
                </label>
                <select
                  name="bankAccountId"
                  value={formData.bankAccountId}
                  onChange={handleChange}
                  required
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">Banka Hesabı Seçin...</option>
                  {bankAccounts.map(bank => (
                    <option key={bank.bankAccountId} value={bank.bankAccountId}>
                      {bank.bankaccountName} - {bank.bankaccounIban}
                    </option>
                  ))}
                </select>
                {errors.bankAccountId && <p className="mt-1 text-xs text-red-600">{errors.bankAccountId}</p>}
              </div>

              {/* Para Birimi, İş Merkezi ve Tutar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Para Birimi <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="currencyId"
                    value={formData.currencyId}
                    onChange={handleChange}
                    required
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  >
                    <option value="">Seçin...</option>
                    {currencies.map(currency => (
                      <option key={currency.currencyId} value={currency.currencyId}>
                        {currency.currencyCode} - {currency.currencyName}
                      </option>
                    ))}
                  </select>
                  {errors.currencyId && <p className="mt-1 text-xs text-red-600">{errors.currencyId}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    İş Merkezi
                  </label>
                  <select
                    name="businessCenterId"
                    value={formData.businessCenterId || ''}
                    onChange={handleChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  >
                    <option value="">İş Merkezi Seçin</option>
                    {businessCenters.map((bc, index) => (
                      <option key={bc.businessCenterId || `business-center-${index}`} value={bc.businessCenterId}>
                        {bc.businessCenterCode ? `${bc.businessCenterCode} - ${bc.businessCenterName}` : bc.businessCenterName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tutar <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount === 0 ? '' : formData.amount}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || value === '.') {
                        setFormData(prev => ({ ...prev, amount: 0 }));
                      } else {
                        const numValue = parseFloat(value);
                        if (!isNaN(numValue) && numValue >= 0) {
                          setFormData(prev => ({ ...prev, amount: numValue }));
                        }
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '' || e.target.value === '.') {
                        setFormData(prev => ({ ...prev, amount: 0 }));
                      }
                    }}
                    step="0.01"
                    min="0"
                    required
                    placeholder="0"
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  />
                  {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
                </div>
              </div>

              {/* Tarih ve Dekont No */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tarih <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  />
                  {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Dekont No
                  </label>
                  <input
                    type="text"
                    name="documentNo"
                    value={formData.documentNo}
                    onChange={handleChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                    placeholder="Opsiyonel"
                  />
                  {errors.documentNo && <p className="mt-1 text-xs text-red-600">{errors.documentNo}</p>}
                </div>
              </div>

              {/* Açıklama */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Açıklama
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none text-xs"
                  placeholder="Opsiyonel açıklama..."
                />
                {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
              </div>
            </div>
          </div>

          {/* Footer Buttons - Kompakt */}
          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-3 flex justify-end space-x-2.5 shadow-lg">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
              disabled={loading}
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-md text-xs font-medium inline-flex items-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white mr-1.5"></div>
                  Kaydediliyor...
                </>
              ) : (
                initialData ? 'Güncelle' : 'Kaydet'
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default IncomingTransferModal;

