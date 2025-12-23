import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CreditCard, Building2, Hash, CalendarDays, DollarSign } from 'lucide-react';
import { PosResponseDto, PosRequestDto } from '../../types/pos';
import { BankResponseDto } from '../../types/bank';

interface FormErrors {
  [key: string]: string;
}

interface PosCardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: PosRequestDto) => void;
  initialData: PosResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  banks: BankResponseDto[];
  companyId: string;
  branchId: string;
}

const PosCardModal: React.FC<PosCardModalProps> = ({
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
  const [posCode, setPosCode] = useState('');
  const [posName, setPosName] = useState('');
  const [posDay, setPosDay] = useState(0);
  const [posCommission, setPosCommission] = useState(0);
  const [bankId, setBankId] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Reset form when modal opens/closes or initial data changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setPosCode(initialData.posCode || '');
        setPosName(initialData.posName || '');
        setPosDay(initialData.posDay || 0);
        setPosCommission(initialData.posCommission || 0);
        setBankId(initialData.bankId || '');
        setIsActive(initialData.isActive ?? true);
      } else {
        setPosCode('');
        setPosName('');
        setPosDay(0);
        setPosCommission(0);
        setBankId('');
        setIsActive(true);
      }
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData: PosRequestDto = {
      posCode: posCode.trim(),
      posName: posName.trim(),
      posDay,
      posCommission,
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
        className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white dark:bg-gray-900 shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
          <div className="bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <CreditCard className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {initialData ? 'POS Kartı Düzenle' : 'Yeni POS Kartı'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {initialData ? 'POS kartı bilgilerini güncelleyin' : 'Yeni POS kartı oluşturun'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              type="button"
              disabled={loading}
              className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            
            {/* POS Information */}
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-800">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg">
                  <CreditCard className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">POS Bilgileri</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* POS Kodu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    POS Kodu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Hash className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={posCode}
                      onChange={(e) => setPosCode(e.target.value)}
                      placeholder="Örn: POS-001"
                      required
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 ${
                        errors.posCode ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.posCode && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.posCode}
                    </div>
                  )}
                </div>

                {/* POS Adı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    POS Adı <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CreditCard className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={posName}
                      onChange={(e) => setPosName(e.target.value)}
                      placeholder="Örn: İş Bankası POS"
                      required
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 ${
                        errors.posName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.posName && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.posName}
                    </div>
                  )}
                </div>

                {/* Banka */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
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
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 ${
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
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.bankId}
                    </div>
                  )}
                </div>

                {/* POS Günü */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    POS Günü
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      value={posDay}
                      onChange={(e) => setPosDay(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min={0}
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 ${
                        errors.posDay ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.posDay && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.posDay}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Ödeme tahsilat günü (gün cinsinden)
                  </p>
                </div>

                {/* POS Komisyonu */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    POS Komisyonu (%)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      value={posCommission}
                      onChange={(e) => setPosCommission(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      min={0}
                      max={100}
                      step={0.01}
                      className={`w-full border rounded-lg px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 ${
                        errors.posCommission ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.posCommission && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.posCommission}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Banka tarafından alınan komisyon oranı
                  </p>
                </div>

                {/* Durum - POS Bilgileri içinde, seçilebilir */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    Durum <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={isActive ? 'true' : 'false'}
                    onChange={(e) => setIsActive(e.target.value === 'true')}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
              </div>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-white dark:bg-gray-900 px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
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

export default PosCardModal;
