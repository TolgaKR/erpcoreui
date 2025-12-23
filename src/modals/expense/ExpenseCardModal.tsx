import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, AlertCircle, Building2, Hash } from 'lucide-react';
import { ExpenseCardRequestDto, ExpenseCardResponseDto } from '../../types/expense';
import { TaxResponseDto } from '../../types/tax';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

interface ExpenseCardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: ExpenseCardRequestDto) => void;
  initialData: ExpenseCardResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  units: { id: string; name: string; code?: string }[];
  mainGroups: { id: string; name: string; code?: string }[];
  taxes: TaxResponseDto[];
}

const ExpenseCardModal: React.FC<ExpenseCardModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  units,
  mainGroups,
  taxes
}) => {
  const { user } = useAuth();

  const [formData, setFormData] = useState<ExpenseCardRequestDto>({
    costCode: '',
    costName: '',
    costPrice: 0,
    taxRate: 0,
    isActive: true,
    unitId: '',
    mainGroupId: '',
    mainGroupCode: '',
    companyId: user?.companyId || '',
    branchId: user?.branchId || ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        costCode: initialData.costCode || '',
        costName: initialData.costName || '',
        costPrice: initialData.costPrice || 0,
        taxRate: initialData.taxRate || 0,
        isActive: initialData.isActive ?? true,
        unitId: initialData.unitId || '',
        mainGroupId: initialData.mainGroupId || '',
        mainGroupCode: initialData.mainGroupCode || '',
        companyId: initialData.companyId || user?.companyId || '',
        branchId: initialData.branchId || user?.branchId || ''
      });
    } else {
      setFormData({
        costCode: '',
        costName: '',
        costPrice: 0,
        taxRate: taxes && taxes.length > 0 ? taxes[0].taxRate : 0,
        isActive: true,
        unitId: units && units.length > 0 ? units[0].id : '',
        mainGroupId: mainGroups && mainGroups.length > 0 ? mainGroups[0].id : '',
        mainGroupCode: mainGroups && mainGroups.length > 0 ? (mainGroups[0].code || '') : '',
        companyId: user?.companyId || '',
        branchId: user?.branchId || ''
      });
    }
  }, [initialData, open, user?.companyId, user?.branchId, taxes, units, mainGroups]);
  
  // Set default values when taxes, units, or mainGroups are loaded
  useEffect(() => {
    if (!initialData && open && taxes && taxes.length > 0 && formData.taxRate === 0) {
      setFormData(prev => ({
        ...prev,
        taxRate: taxes[0].taxRate
      }));
    }
  }, [taxes, open, initialData, formData.taxRate]);

  const handleInputChange = useCallback((field: keyof ExpenseCardRequestDto, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  }, [formData, onSubmit]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  if (!open) return null;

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
                    {initialData ? 'Masraf Kartı Düzenle' : 'Yeni Masraf Kartı Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Masraf kartı bilgilerini güncelleyin' : 'Yeni masraf kartı oluşturun'}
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
              {/* Temel Bilgiler */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Building2 className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">Masraf Temel Bilgileri</h4>
                    <p className="text-xs text-gray-500">Masraf kartının kod, ad ve temel ayarlarını tanımlayın</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Masraf Kodu */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Masraf Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        value={formData.costCode}
                        onChange={(e) => handleInputChange('costCode', e.target.value)}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          errors.costCode ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masraf kodu girin"
                        disabled={loading}
                      />
                    </div>
                    {errors.costCode && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.costCode}
                      </p>
                    )}
                  </div>

                  {/* Masraf Adı */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Masraf Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        value={formData.costName}
                        onChange={(e) => handleInputChange('costName', e.target.value)}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          errors.costName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masraf adı girin"
                        disabled={loading}
                      />
                    </div>
                    {errors.costName && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.costName}
                      </p>
                    )}
                  </div>

                  {/* Masraf Fiyatı */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Masraf Fiyatı <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.costPrice}
                      onChange={(e) => handleInputChange('costPrice', parseFloat(e.target.value) || 0)}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.costPrice ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="0.00"
                      disabled={loading}
                    />
                    {errors.costPrice && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.costPrice}
                      </p>
                    )}
                  </div>

                  {/* Vergi Oranı */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Vergi Oranı <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.taxRate}
                      onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value))}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.taxRate ? 'border-red-500' : 'border-gray-300'
                      }`}
                      disabled={loading}
                    >
                      <option value="">Vergi oranı seçin</option>
                      {taxes?.map((tax) => (
                        <option key={tax.taxId} value={tax.taxRate}>
                          {tax.taxRate === 0 ? 'KDV Muaf (%0)' : `%${tax.taxRate} KDV`}
                        </option>
                      ))}
                    </select>
                    {errors.taxRate && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.taxRate}
                      </p>
                    )}
                  </div>

                  {/* Birim */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Birim <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.unitId}
                      onChange={(e) => handleInputChange('unitId', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.unitId ? 'border-red-500' : 'border-gray-300'
                      }`}
                      disabled={loading}
                    >
                      <option value="">Birim seçin</option>
                      {units?.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name}
                        </option>
                      ))}
                    </select>
                    {errors.unitId && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.unitId}
                      </p>
                    )}
                  </div>

                  {/* Ana Grup */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Ana Grup <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.mainGroupId}
                      onChange={(e) => {
                        const selected = mainGroups?.find(g => g.id === e.target.value);
                        handleInputChange('mainGroupId', e.target.value);
                        handleInputChange('mainGroupCode', selected?.code || '');
                      }}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                        errors.mainGroupId ? 'border-red-500' : 'border-gray-300'
                      }`}
                      disabled={loading}
                    >
                      <option value="">Ana grup seçin</option>
                      {mainGroups?.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.name}
                        </option>
                      ))}
                    </select>
                    {errors.mainGroupId && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.mainGroupId}
                      </p>
                    )}
                    {errors.mainGroupCode && (
                      <p className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.mainGroupCode}
                      </p>
                    )}
                  </div>

                  {/* Durum (dropdown) */}
                  <div className="space-y-1 mt-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Durum <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.isActive ? 'true' : 'false'}
                      onChange={(e) => handleInputChange('isActive', e.target.value === 'true')}
                      className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      disabled={loading}
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Pasif</option>
                    </select>
                  </div>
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

export default ExpenseCardModal;













































































