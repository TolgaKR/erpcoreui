import React, { useState, useEffect } from 'react';
import { X, FileText, Plus, Trash2 } from 'lucide-react';
import {
  ExpenseVoucherRequestDto,
  ExpenseVoucherResponseDto,
  FinanceLineRequestDto,
  FinanceTargetType,
  FinanceTargetTypeNames,
  TransactionType
} from '../../types/expenseVoucher';
import { CurrencyResponseDto } from '../../types/currency';
import { AccountResponseDto } from '../../types/account';
import { CostCardResponseDto } from '../../types/cost';
import { BusinessCenterResponseDto } from '../../types/businessCenter';

interface ExpenseVoucherModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ExpenseVoucherRequestDto) => void;
  initialData?: ExpenseVoucherResponseDto | null;
  loading?: boolean;
  errors?: { [key: string]: string };
  currencies: CurrencyResponseDto[];
  accounts: AccountResponseDto[];
  costCards: CostCardResponseDto[];
  businessCenters: BusinessCenterResponseDto[];
  companyId: string;
  branchId: string;
}

const ExpenseVoucherModal: React.FC<ExpenseVoucherModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {},
  currencies,
  accounts,
  costCards,
  businessCenters,
  companyId,
  branchId,
}) => {
  const [formData, setFormData] = useState<ExpenseVoucherRequestDto>({
    companyId,
    branchId,
    currencyId: '',
    documentNo: '',
    date: new Date().toISOString().slice(0, 16),
    description: '',
    businessCenterId: undefined,
    lines: [],
  });

  // Tek bir kalem için state
  const [currentLine, setCurrentLine] = useState<FinanceLineRequestDto>({
    targetType: FinanceTargetType.ACCOUNT,
    targetId: '',
    amount: 0,
    transactionType: TransactionType.DEBIT, // Gider Makbuzu = Gider = DEBIT
    description: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        currencyId: initialData.currencyId,
        documentNo: initialData.documentNo || '',
        date: initialData.date || new Date().toISOString().slice(0, 16),
        description: initialData.description || '',
        businessCenterId: initialData.businessCenterId || undefined,
        lines: initialData.lines?.map(line => ({
          targetType: line.targetType,
          targetId: line.targetId,
          amount: line.amount,
          transactionType: TransactionType.DEBIT, // Gider Makbuzu için DEBIT
          description: line.description || '',
        })) || [],
      });
    } else {
      setFormData({
        companyId,
        branchId,
        currencyId: currencies.find(c => c.currencyCode === 'TRY')?.currencyId || '',
        documentNo: '',
        date: new Date().toISOString().slice(0, 16),
        description: '',
        businessCenterId: undefined,
        lines: [],
      });
    }
  }, [initialData, companyId, branchId, currencies]);

  useEffect(() => {
    if (!open) {
      setFormData({
        companyId,
        branchId,
        currencyId: currencies.find(c => c.currencyCode === 'TRY')?.currencyId || '',
        documentNo: '',
        date: new Date().toISOString().slice(0, 16),
        description: '',
        businessCenterId: undefined,
        lines: [],
      });
      setCurrentLine({
        targetType: FinanceTargetType.ACCOUNT,
        targetId: '',
        amount: 0,
        transactionType: TransactionType.DEBIT,
        description: '',
      });
    }
  }, [open, companyId, branchId, currencies]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // Boş string'i undefined'a çevir
    const finalValue = value === '' ? undefined : value;
    setFormData(prev => ({
      ...prev,
      [name]: finalValue
    }));
  };

  const handleLineChange = (field: keyof FinanceLineRequestDto, value: any) => {
    if (field === 'amount') {
      // Tutar için özel işleme - 0 silinebilir olsun
      if (value === '' || value === '.') {
        setCurrentLine(prev => ({ ...prev, [field]: 0 }));
      } else {
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue >= 0) {
          setCurrentLine(prev => ({ ...prev, [field]: numValue }));
        }
      }
    } else if (field === 'targetType') {
      // Cins değişince seçimi sıfırla (alış faturası mantığı gibi)
      setCurrentLine(prev => ({
        ...prev,
        targetType: value as FinanceTargetType,
        targetId: '',
      }));
    } else {
      setCurrentLine(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleAddLine = () => {
    if (!currentLine.targetId || currentLine.amount <= 0) {
      alert('Lütfen cins ve tutar giriniz.');
      return;
    }

    setFormData(prev => ({
      ...prev,
      lines: [...prev.lines, { ...currentLine }]
    }));

    // Reset current line
    setCurrentLine({
      targetType: FinanceTargetType.ACCOUNT,
      targetId: '',
      amount: 0,
      transactionType: TransactionType.DEBIT,
      description: '',
    });
  };

  const handleRemoveLine = (index: number) => {
    setFormData(prev => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.lines.length === 0) {
      alert('En az bir kalem eklemelisiniz.');
      return;
    }
    onSubmit(formData);
  };

  const getTotalAmount = () => {
    return formData.lines.reduce((sum, line) => sum + line.amount, 0);
  };

  const getCurrencyCode = () => {
    return currencies.find(c => c.currencyId === formData.currencyId)?.currencyCode || '';
  };

  const getTargetName = (line: FinanceLineRequestDto) => {
    if (line.targetType === FinanceTargetType.ACCOUNT) {
      const account = accounts.find(a => a.accountId === line.targetId);
      return account ? account.accountName : 'Bilinmiyor';
    } else {
      const costCard = costCards.find(c => c.costId === line.targetId);
      return costCard ? costCard.costName : 'Bilinmiyor';
    }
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
                {initialData ? 'Gider Pusulası Düzenle' : 'Yeni Gider Pusulası'}
              </h3>
              <p className="text-xs text-slate-200">
                Gider pusulası bilgilerini girin ve kalemler ekleyin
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
              Başlık Bilgileri
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Para Birimi */}
              <div>
                <label htmlFor="currencyId" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Para Birimi <span className="text-red-500">*</span>
                </label>
                <select
                  id="currencyId"
                  name="currencyId"
                  value={formData.currencyId}
                  onChange={handleChange}
                  required
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">Seçiniz</option>
                  {currencies.map(currency => (
                    <option key={currency.currencyId} value={currency.currencyId}>
                      {currency.currencyCode} - {currency.currencyName}
                    </option>
                  ))}
                </select>
                {errors.currencyId && <p className="mt-1 text-xs text-red-600">{errors.currencyId}</p>}
              </div>

              {/* İş Merkezi */}
              <div>
                <label htmlFor="businessCenterId" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  İş Merkezi
                </label>
                <select
                  id="businessCenterId"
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

              {/* Belge No */}
              <div>
                <label htmlFor="documentNo" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Belge No
                </label>
                <input
                  type="text"
                  id="documentNo"
                  name="documentNo"
                  value={formData.documentNo}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
                {errors.documentNo && <p className="mt-1 text-xs text-red-600">{errors.documentNo}</p>}
              </div>

              {/* Tarih */}
              <div>
                <label htmlFor="date" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tarih <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
                {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
              </div>

              {/* Açıklama */}
              <div className="md:col-span-2">
                <label htmlFor="description" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Açıklama
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs resize-none"
                />
              </div>
            </div>
          </div>

          {/* Kalem Ekleme */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 flex items-center uppercase tracking-wide">
              <Plus className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Yeni Kalem Ekle
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Cins Tipi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cins <span className="text-red-500">*</span>
                </label>
                <select
                  value={currentLine.targetType}
                  onChange={(e) => handleLineChange('targetType', e.target.value as FinanceTargetType)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  {Object.entries(FinanceTargetTypeNames).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              {/* Cins Seçimi (Cari veya Masraf) */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {currentLine.targetType === FinanceTargetType.ACCOUNT ? 'Cari Hesap' : 'Masraf Kartı'} <span className="text-red-500">*</span>
                </label>
                <select
                  value={currentLine.targetId}
                  onChange={(e) => handleLineChange('targetId', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">Seçiniz</option>
                  {currentLine.targetType === FinanceTargetType.ACCOUNT
                    ? accounts.map(account => (
                        <option key={account.accountId} value={account.accountId}>
                          {account.accountCode} - {account.accountName}
                        </option>
                      ))
                    : costCards.map(costCard => (
                        <option key={costCard.costId} value={costCard.costId}>
                          {costCard.costCode} - {costCard.costName}
                        </option>
                      ))
                  }
                </select>
              </div>

              {/* Tutar */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tutar <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={currentLine.amount === 0 ? '' : currentLine.amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || value === '.') {
                      handleLineChange('amount', 0);
                    } else {
                      const numValue = parseFloat(value);
                      if (!isNaN(numValue) && numValue >= 0) {
                        handleLineChange('amount', numValue);
                      }
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value === '' || e.target.value === '.') {
                      handleLineChange('amount', 0);
                    }
                  }}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>

              {/* Açıklama */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Açıklama
                </label>
                <input
                  type="text"
                  value={currentLine.description}
                  onChange={(e) => handleLineChange('description', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddLine}
              className="w-full mt-3 inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-md text-xs font-medium transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Kalem Ekle
            </button>
          </div>

          {/* Kalemler Listesi */}
          {formData.lines.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-slate-50 dark:bg-slate-700">
                    <tr>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Cins</th>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Cari/Masraf</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Tutar</th>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Açıklama</th>
                      <th className="px-2.5 py-1.5 text-center text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {formData.lines.map((line, index) => (
                      <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <td className="px-2.5 py-1.5 text-xs text-gray-900 dark:text-white">
                          {FinanceTargetTypeNames[line.targetType]}
                        </td>
                        <td className="px-2.5 py-1.5 text-xs text-gray-900 dark:text-white">{getTargetName(line)}</td>
                        <td className="px-2.5 py-1.5 text-xs text-right font-semibold text-slate-600 dark:text-slate-200">
                      {line.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {getCurrencyCode()}
                        </td>
                        <td className="px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-400">{line.description || '-'}</td>
                        <td className="px-2.5 py-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(index)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 dark:bg-slate-700">
                    <tr>
                      <td colSpan={2} className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Toplam</td>
                      <td className="px-2.5 py-1.5 text-xs text-right font-bold text-slate-600 dark:text-slate-200">
                        {getTotalAmount().toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {getCurrencyCode()}
                      </td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {formData.lines.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-dashed border-gray-300 dark:border-gray-600 p-6 text-center text-gray-500 dark:text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Henüz kalem eklenmedi. Yukarıdaki formdan kalem ekleyebilirsiniz.</p>
            </div>
          )}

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
              disabled={loading || formData.lines.length === 0}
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

export default ExpenseVoucherModal;



