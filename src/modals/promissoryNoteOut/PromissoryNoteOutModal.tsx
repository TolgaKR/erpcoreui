import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, FileText } from 'lucide-react';
import { PromissoryNoteOutRequestDto, PromissoryNoteOutResponseDto, FinanceLineRequestDto, FinanceTargetType, TransactionType } from '../../types/promissoryNoteOut';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';
import { BusinessCenterResponseDto } from '../../types/businessCenter';

interface PromissoryNoteOutModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PromissoryNoteOutRequestDto) => void;
  initialData?: PromissoryNoteOutResponseDto | null;
  loading?: boolean;
  errors?: { [key: string]: string };
  accounts: AccountResponseDto[];
  currencies: CurrencyResponseDto[];
  businessCenters: BusinessCenterResponseDto[];
  companyId: string;
  branchId: string;
}

// Senet detayları için geçici interface (description içinde JSON olarak saklanacak)
interface PromissoryNoteDetails {
  noteNo?: string;
  noteDate?: string;
  maturityDate?: string;
  bankId?: string;
  bankName?: string;
}

const PromissoryNoteOutModal: React.FC<PromissoryNoteOutModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {},
  accounts,
  currencies,
  businessCenters,
  companyId,
  branchId,
}) => {
  const [formData, setFormData] = useState<PromissoryNoteOutRequestDto>({
    companyId,
    branchId,
    currencyId: '',
    documentNo: '',
    date: new Date().toISOString().slice(0, 16),
    description: '',
    lines: [],
    businessCenterId: undefined,
  });

  // Her line için geçici form (senet detayları + finansal bilgiler)
  const [currentLine, setCurrentLine] = useState<{
    targetType: FinanceTargetType;
    targetId: string;
    amount: number;
    description: string;
    transactionType: TransactionType;
    // Senet detayları (description içinde JSON olarak saklanacak)
    noteNo: string;
    noteDate: string;
    maturityDate: string;
  }>({
    targetType: FinanceTargetType.ACCOUNT,
    targetId: '',
    amount: 0,
    description: '',
    transactionType: TransactionType.DEBIT, // Senet Çıkış için DEBIT
    noteNo: '',
    noteDate: new Date().toISOString().slice(0, 10),
    maturityDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        currencyId: initialData.currencyId || '',
        documentNo: initialData.documentNo || '',
        date: initialData.date ? new Date(initialData.date).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
        description: initialData.description || '',
        lines: initialData.lines || [],
        businessCenterId: initialData.businessCenterId || undefined,
      });
    } else {
      setFormData({
        companyId,
        branchId,
        currencyId: currencies.find(c => c.currencyCode === 'TRY')?.currencyId || '',
        documentNo: '',
        date: new Date().toISOString().slice(0, 16),
        description: '',
        lines: [],
        businessCenterId: undefined,
      });
    }
  }, [initialData, companyId, branchId, currencies, open]);

  useEffect(() => {
    if (!open) {
      setFormData({
        companyId,
        branchId,
        currencyId: currencies.find(c => c.currencyCode === 'TRY')?.currencyId || '',
        documentNo: '',
        date: new Date().toISOString().slice(0, 16),
        description: '',
        lines: [],
        businessCenterId: undefined,
      });
      setCurrentLine({
        targetType: FinanceTargetType.ACCOUNT,
        targetId: '',
        amount: 0,
        description: '',
        transactionType: TransactionType.DEBIT,
        noteNo: '',
        noteDate: new Date().toISOString().slice(0, 10),
        maturityDate: new Date().toISOString().slice(0, 10),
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

  const handleLineChange = (field: string, value: any) => {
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
    } else {
      setCurrentLine(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleAddLine = () => {
    // Validation
    if (!currentLine.targetId) {
      alert('Lütfen cari hesap seçiniz.');
      return;
    }
    if (!currentLine.noteNo || currentLine.noteNo.trim() === '') {
      alert('Lütfen senet no giriniz.');
      return;
    }
    if (!currentLine.noteDate) {
      alert('Lütfen senet tarihi giriniz.');
      return;
    }
    if (!currentLine.maturityDate) {
      alert('Lütfen vade tarihi giriniz.');
      return;
    }
    if (!currentLine.amount || currentLine.amount <= 0) {
      alert('Lütfen geçerli bir tutar giriniz.');
      return;
    }

    // Senet detaylarını description içinde JSON olarak sakla
    const noteDetails: PromissoryNoteDetails = {
      noteNo: currentLine.noteNo,
      noteDate: currentLine.noteDate,
      maturityDate: currentLine.maturityDate,
    };

    // FinanceLineRequestDto oluştur
    const lineToAdd: FinanceLineRequestDto = {
      targetType: currentLine.targetType,
      targetId: currentLine.targetId,
      amount: currentLine.amount,
      transactionType: TransactionType.DEBIT, // Senet Çıkış için her zaman DEBIT
      description: JSON.stringify(noteDetails) + (currentLine.description ? ` | ${currentLine.description}` : ''),
    };

    setFormData(prev => ({
      ...prev,
      lines: [...prev.lines, lineToAdd]
    }));

    // Reset current line
    setCurrentLine({
      targetType: FinanceTargetType.ACCOUNT,
      targetId: '',
      amount: 0,
      description: '',
      transactionType: TransactionType.DEBIT,
      noteNo: '',
      noteDate: new Date().toISOString().slice(0, 10),
      maturityDate: new Date().toISOString().slice(0, 10),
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
    
    // Validation
    if (!formData.currencyId) {
      alert('Lütfen para birimi seçiniz.');
      return;
    }
    
    if (formData.lines.length === 0) {
      alert('Lütfen en az bir senet kalemi ekleyin.');
      return;
    }
    
    // Her kalem için validation
    for (let i = 0; i < formData.lines.length; i++) {
      const line = formData.lines[i];
      if (!line.targetId) {
        alert(`${i + 1}. kalem için cari hesap seçiniz.`);
        return;
      }
      if (!line.amount || line.amount <= 0) {
        alert(`${i + 1}. kalem için geçerli bir tutar giriniz.`);
        return;
      }
    }
    
    onSubmit(formData);
  };

  const getTotalAmount = () => {
    return formData.lines.reduce((sum, line) => sum + line.amount, 0);
  };

  const getAccountName = (accountId: string) => {
    const account = accounts.find(a => a.accountId === accountId);
    return account ? account.accountName : 'Bilinmiyor';
  };

  const parseNoteDetails = (description?: string): PromissoryNoteDetails | null => {
    if (!description) return null;
    try {
      // JSON string'i bul
      const jsonMatch = description.match(/\{.*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      // JSON parse hatası
    }
    return null;
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-[100000]"
        onClick={onClose}
      />

      {/* Drawer - Daha dar genişlik */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-[80%] md:w-[650px] lg:w-[700px] xl:w-[750px] bg-white dark:bg-gray-800 shadow-2xl z-[100001] transform transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        {/* Header - Kompakt */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-5 py-3 flex items-center justify-between z-10 shadow-md">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-white/10 backdrop-blur-sm rounded-lg">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {initialData ? 'Senet Çıkış Düzenle' : 'Yeni Senet Çıkış'}
              </h3>
              <p className="text-xs text-slate-200">
                Müşteriye verilen senet bilgilerini girin ve kalemler ekleyin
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
            
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                  {errors.documentNo && <p className="text-xs text-red-600 mt-1">{errors.documentNo}</p>}
                </div>

                {/* İşlem Tarihi */}
                <div>
                  <label htmlFor="date" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    İşlem Tarihi <span className="text-red-500">*</span>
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
                  {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date}</p>}
                </div>
              </div>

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
                    <option value="">Para Birimi Seçin...</option>
                    {currencies.map(currency => (
                      <option key={currency.currencyId} value={currency.currencyId}>
                        {currency.currencyCode} - {currency.currencyName}
                      </option>
                    ))}
                  </select>
                  {errors.currencyId && <p className="text-xs text-red-600 mt-1">{errors.currencyId}</p>}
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
              </div>

              {/* Açıklama */}
              <div>
                <label htmlFor="description" className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Açıklama
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none text-xs"
                />
              </div>
            </div>
          </div>

          {/* Senet Kalem Ekleme */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5 space-y-3">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white flex items-center uppercase tracking-wide">
              <Plus className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Yeni Senet Kalemi Ekle
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Cari Hesap */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cari Hesap (Müşteri) <span className="text-red-500">*</span>
                </label>
                <select
                  value={currentLine.targetId}
                  onChange={(e) => handleLineChange('targetId', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">Cari Hesap Seçin...</option>
                  {accounts.map(account => (
                    <option key={account.accountId} value={account.accountId}>
                      {account.accountName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Senet No */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Senet No <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={currentLine.noteNo}
                  onChange={(e) => handleLineChange('noteNo', e.target.value)}
                  placeholder="Senet numarasını girin"
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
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
                  onChange={(e) => handleLineChange('amount', e.target.value)}
                  onBlur={(e) => {
                    if (e.target.value === '' || e.target.value === '.') {
                      handleLineChange('amount', 0);
                    }
                  }}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>

              {/* Senet Tarihi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Senet Tarihi <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={currentLine.noteDate}
                  onChange={(e) => handleLineChange('noteDate', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>

              {/* Vade Tarihi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Vade Tarihi <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={currentLine.maturityDate}
                  onChange={(e) => handleLineChange('maturityDate', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>

              {/* Açıklama */}
              <div className="md:col-span-2">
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
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-md text-xs font-medium transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Senet Kalemi Ekle
            </button>
          </div>

          {/* Senet Kalemleri Listesi */}
          {formData.lines.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5 space-y-2.5">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-semibold text-gray-900 dark:text-white uppercase tracking-wide">Senet Kalemleri ({formData.lines.length})</h4>
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Toplam: {getTotalAmount().toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                </div>
              </div>
              
              <div className="space-y-2">
                {formData.lines.map((line, index) => {
                  const noteDetails = parseNoteDetails(line.description);
                  return (
                    <div key={index} className="flex items-center gap-2.5 bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-md border border-gray-200 dark:border-gray-700">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            Cari:
                          </span>
                          <span className="text-xs font-medium text-gray-900 dark:text-white">
                            {getAccountName(line.targetId)}
                          </span>
                          {noteDetails?.noteNo && (
                            <>
                              <span className="text-xs text-gray-500 dark:text-gray-400">•</span>
                              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                Senet No:
                              </span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {noteDetails.noteNo}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                          <span className="font-semibold text-slate-600 dark:text-slate-400">
                            {line.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                          </span>
                          {noteDetails?.noteDate && <span>Senet: {new Date(noteDetails.noteDate).toLocaleDateString('tr-TR')}</span>}
                          {noteDetails?.maturityDate && <span>Vade: {new Date(noteDetails.maturityDate).toLocaleDateString('tr-TR')}</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(index)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                        title="Kalemi Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>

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
            onClick={handleSubmit}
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
      </div>
    </>
  );
};

export default PromissoryNoteOutModal;



