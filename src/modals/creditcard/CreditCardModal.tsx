import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CreditCard, Building2, Hash, CalendarDays } from 'lucide-react';
import { CreditCardResponseDto, CreditCardRequestDto } from '../../types/creditCard';
import { BankResponseDto } from '../../types/bank';

interface FormErrors {
  [key: string]: string;
}

interface CreditCardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: CreditCardRequestDto) => void;
  initialData: CreditCardResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  banks: BankResponseDto[];
  companyId: string;
  branchId: string;
}

const CreditCardModal: React.FC<CreditCardModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  banks,
  companyId,
  branchId
}) => {
  const [creditcardCode, setCreditcardCode] = useState('');
  const [creditcardName, setCreditcardName] = useState('');
  const [creditcardNumber, setCreditcardNumber] = useState('');
  const [creditcardlastDate, setCreditcardlastDate] = useState('');
  const [creditcardlastaccountDate, setCreditcardlastaccountDate] = useState('');
  const [bankId, setBankId] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Reset form when modal opens/closes or initial data changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setCreditcardCode(initialData.creditcardCode || '');
        setCreditcardName(initialData.creditcardName || '');
        setCreditcardNumber(initialData.creditcardNumber || '');
        setCreditcardlastDate(initialData.creditcardlastDate || '');
        setCreditcardlastaccountDate(initialData.creditcardlastaccountDate || '');
        setBankId(initialData.bankId || '');
        setIsActive(initialData.isActive ?? true);
      } else {
        setCreditcardCode('');
        setCreditcardName('');
        setCreditcardNumber('');
        setCreditcardlastDate('');
        setCreditcardlastaccountDate('');
        setBankId('');
        setIsActive(true);
      }
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData: CreditCardRequestDto = {
      creditcardCode: creditcardCode.trim(),
      creditcardName: creditcardName.trim(),
      creditcardNumber: creditcardNumber.trim(),
      creditcardlastDate,
      creditcardlastaccountDate,
      bankId,
      isActive,
      companyId,
      branchId
    };

    onSubmit(formData);
  };

  const handleClose = () => {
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
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {initialData ? 'Kredi Kartı Düzenle' : 'Yeni Kredi Kartı'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {initialData ? 'Kredi kartı bilgilerini güncelleyin' : 'Yeni kredi kartı oluşturun'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              type="button"
              disabled={loading}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            
            {/* Card Information */}
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg">
                  <CreditCard className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Kart Bilgileri</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kart Kodu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kart Kodu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Hash className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={creditcardCode}
                      onChange={(e) => setCreditcardCode(e.target.value)}
                      placeholder="Örn: CC-001"
                      required
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.creditcardCode ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.creditcardCode && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.creditcardCode}
                    </div>
                  )}
                </div>

                {/* Kart Adı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kart Adı <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CreditCard className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={creditcardName}
                      onChange={(e) => setCreditcardName(e.target.value)}
                      placeholder="Örn: İş Bankası Kredi Kartı"
                      required
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.creditcardName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.creditcardName && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.creditcardName}
                    </div>
                  )}
                </div>

                {/* Kart Numarası */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kart Numarası <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={creditcardNumber}
                    onChange={(e) => setCreditcardNumber(e.target.value)}
                    placeholder="**** **** **** ****"
                    maxLength={19}
                    required
                    className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                      errors.creditcardNumber ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.creditcardNumber && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.creditcardNumber}
                    </div>
                  )}
                </div>

                {/* Banka */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Banka <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-4 w-4 text-gray-400" />
                    </div>
                    <select
                      value={bankId}
                      onChange={(e) => setBankId(e.target.value)}
                      required
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.bankId ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Banka seçin</option>
                      {banks.map(bank => (
                        <option key={bank.bankId} value={bank.bankId}>
                          {bank.bankName}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.bankId && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.bankId}
                    </div>
                  )}
                </div>

                {/* Son Kullanma Tarihi */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Son Kullanma Tarihi <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      value={creditcardlastDate}
                      onChange={(e) => setCreditcardlastDate(e.target.value)}
                      required
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.creditcardlastDate ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.creditcardlastDate && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.creditcardlastDate}
                    </div>
                  )}
                </div>

                {/* Son Hesap Tarihi */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Son Hesap Tarihi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      value={creditcardlastaccountDate}
                      onChange={(e) => setCreditcardlastaccountDate(e.target.value)}
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.creditcardlastaccountDate ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.creditcardlastaccountDate && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.creditcardlastaccountDate}
                    </div>
                  )}
                </div>

                {/* Durum - Kart Bilgileri içinde, seçilebilir */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Durum <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={isActive ? 'true' : 'false'}
                    onChange={(e) => setIsActive(e.target.value === 'true')}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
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

export default CreditCardModal;
