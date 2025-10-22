import React from 'react';
import { X, Save, AlertCircle, CreditCard, Building2, Hash, CalendarDays } from 'lucide-react';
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

// InputField component outside to prevent re-creation
const InputField = ({
  label,
  name,
  type = 'text',
  required = false,
  placeholder,
  children,
  helpText,
  icon,
  maxLength,
  value,
  onChange,
  errors
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  children?: React.ReactNode;
  helpText?: string;
  icon?: React.ReactNode;
  maxLength?: number;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  errors?: FormErrors;
}) => (
  <div className="space-y-1">
    <label className="block text-xs font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children || (
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="text-gray-400">
              {icon}
            </div>
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
            errors?.[name] ? 'border-red-300' : 'border-gray-200'
          } ${icon ? 'pl-10' : ''}`}
          required={required}
        />
      </div>
    )}
    {errors?.[name] && (
      <div className="flex items-center text-xs text-red-600">
        <AlertCircle className="w-3 h-3 mr-1" />
        {errors[name]}
      </div>
    )}
    {helpText && !errors?.[name] && (
      <p className="text-xs text-gray-500">{helpText}</p>
    )}
  </div>
);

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
  const [formData, setFormData] = React.useState<CreditCardRequestDto>({
    creditcardCode: '',
    creditcardName: '',
    creditcardNumber: '',
    creditcardlastDate: '',
    creditcardlastaccountDate: '',
    isActive: true,
    companyId: companyId,
    branchId: branchId,
    bankId: '',
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        creditcardCode: initialData.creditcardCode || '',
        creditcardName: initialData.creditcardName || '',
        creditcardNumber: initialData.creditcardNumber || '',
        creditcardlastDate: initialData.creditcardlastDate || '',
        creditcardlastaccountDate: initialData.creditcardlastaccountDate || '',
        isActive: initialData.isActive ?? true,
        companyId: initialData.companyId || companyId,
        branchId: initialData.branchId || branchId,
        bankId: initialData.bankId || '',
      });
    } else {
      setFormData({
        creditcardCode: '',
        creditcardName: '',
        creditcardNumber: '',
        creditcardlastDate: '',
        creditcardlastaccountDate: '',
        isActive: true,
        companyId: companyId,
        branchId: branchId,
        bankId: '',
      });
    }
  }, [initialData, open, companyId, branchId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {initialData ? 'Kredi Kartı Düzenle' : 'Yeni Kredi Kartı'}
          </h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Credit Card Code */}
            <InputField
              label="Kart Kodu"
              name="creditcardCode"
              value={formData.creditcardCode}
              onChange={handleInputChange}
              errors={errors}
              required
              placeholder="Kart kodu girin"
              icon={<Hash className="w-4 h-4" />}
            />

            {/* Credit Card Name */}
            <InputField
              label="Kart Adı"
              name="creditcardName"
              value={formData.creditcardName}
              onChange={handleInputChange}
              errors={errors}
              required
              placeholder="Kart adı girin"
              icon={<CreditCard className="w-4 h-4" />}
            />

            {/* Credit Card Number */}
            <InputField
              label="Kart Numarası"
              name="creditcardNumber"
              value={formData.creditcardNumber}
              onChange={handleInputChange}
              errors={errors}
              required
              placeholder="Kart numarası girin"
              maxLength={19}
            />

            {/* Last Date */}
            <InputField
              label="Son Kullanma Tarihi"
              name="creditcardlastDate"
              type="date"
              value={formData.creditcardlastDate}
              onChange={handleInputChange}
              errors={errors}
              required
              icon={<CalendarDays className="w-4 h-4" />}
            />

            {/* Last Account Date */}
            <InputField
              label="Son Hesap Tarihi"
              name="creditcardlastaccountDate"
              type="date"
              value={formData.creditcardlastaccountDate}
              onChange={handleInputChange}
              errors={errors}
              icon={<CalendarDays className="w-4 h-4" />}
            />

            {/* Bank */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-700">
                Banka <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  name="bankId"
                  value={formData.bankId}
                  onChange={handleSelectChange}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                    errors.bankId ? 'border-red-300' : 'border-gray-200'
                  }`}
                  required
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
                <div className="flex items-center text-xs text-red-600">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {errors.bankId}
                </div>
              )}
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={formData.isActive}
              onChange={handleInputChange}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
              Aktif
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 inline-flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {initialData ? 'Güncelleniyor...' : 'Kaydediliyor...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {initialData ? 'Güncelle' : 'Kaydet'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreditCardModal;








