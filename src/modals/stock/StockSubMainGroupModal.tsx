import React, { useEffect, useState, useCallback } from 'react';
import { Save, X, Code, ChevronDown, AlertCircle, Package } from 'lucide-react';
import { StockSubMainGroupRequestDto, StockSubMainGroupResponseDto } from '../../types/stockSubMainGroup';
import { StockMainGroupResponseDto } from '../../types/stockMainGroup';

export interface FormErrors {
  [key: string]: string;
}

// InputField component'i dışarı çıkar - re-render sorununu çözer
interface InputFieldProps {
  label: string;
  name: keyof StockSubMainGroupRequestDto;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  type?: 'text' | 'checkbox';
  icon?: React.ReactNode;
  value: string | boolean;
  onChange: (name: keyof StockSubMainGroupRequestDto, value: string | boolean) => void;
  error?: string;
  loading?: boolean;
}

const InputField = React.memo<InputFieldProps>(({
  label,
  name,
  required = false,
  placeholder,
  maxLength,
  type = 'text',
  icon,
  value,
  onChange,
  error,
  loading = false,
}) => (
  <div className="space-y-1">
    <label className="block text-xs font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {icon && type === 'text' && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <div className="text-gray-400">
            {icon}
          </div>
        </div>
      )}
      {type === 'text' ? (
        <input
          type="text"
          value={value as string || ''}
          onChange={e => onChange(name, e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={loading}
          className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
            error ? 'border-red-300' : 'border-gray-200'
          } ${icon ? 'pl-10' : ''}`}
        />
      ) : (
        <input
          type="checkbox"
          checked={value as boolean}
          onChange={e => onChange(name, e.target.checked)}
          disabled={loading}
          className="form-checkbox h-4 w-4 text-slate-600 transition duration-150 ease-in-out"
        />
      )}
    </div>
    {error && (
      <div className="flex items-center text-xs text-red-600">
        <AlertCircle className="w-3 h-3 mr-1" />
        {error}
      </div>
    )}
  </div>
));

interface StockSubMainGroupModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: StockSubMainGroupRequestDto) => void;
  initialData?: StockSubMainGroupResponseDto | null;
  mainGroups: StockMainGroupResponseDto[];
  loading?: boolean;
  errors?: FormErrors;
  companyId: string;
  branchId: string;
}

const StockSubMainGroupModal: React.FC<StockSubMainGroupModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  mainGroups,
  loading = false,
  errors = {},
  companyId,
  branchId,
}) => {
  const [formData, setFormData] = useState<StockSubMainGroupRequestDto>({
    stockMainGroupId: '',
    subMainGroupCode: '',
    subMainGroupName: '',
    isActive: true,
    branchId: branchId,
    subMenuId: ''
  });

  useEffect(() => {
    if (!open) return; // Modal kapalıysa çalışma
    
    if (initialData) {
      setFormData({
        stockMainGroupId: initialData.stockMainGroupId || '',
        subMainGroupCode: initialData.subMainGroupCode || '',
        subMainGroupName: initialData.subMainGroupName || '',
        isActive: initialData.isActive ?? true,
        branchId: initialData.branchId || branchId,
        subMenuId: initialData.subMenuId || ''
      });
    } else {
      setFormData({
        stockMainGroupId: '',
        subMainGroupCode: '',
        subMainGroupName: '',
        isActive: true,
        branchId: branchId,
        subMenuId: ''
      });
    }
  }, [initialData, open, branchId]);

  const handleChange = useCallback((name: keyof StockSubMainGroupRequestDto, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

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
                <ChevronDown className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Stok Alt Grubu Düzenle' : 'Yeni Stok Alt Grubu'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Alt grup bilgilerini güncelleyin' : 'Yeni stok alt grubu oluşturun'}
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
            {/* Sub Main Group Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Package className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Alt Grup Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {/* Ana Grup Seçimi */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Ana Grup <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.stockMainGroupId}
                    onChange={(e) => handleChange('stockMainGroupId', e.target.value)}
                    disabled={loading}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                      errors.stockMainGroupId ? 'border-red-300' : 'border-gray-200'
                    }`}
                  >
                    <option value="">Ana grup seçiniz...</option>
                    {mainGroups.map(mainGroup => (
                      <option key={mainGroup.mainGroupId} value={mainGroup.mainGroupId}>
                        {mainGroup.mainGroupName} ({mainGroup.mainGroupCode})
                      </option>
                    ))}
                  </select>
                  {errors.stockMainGroupId && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.stockMainGroupId}
                    </div>
                  )}
                </div>
                
                <InputField
                  label="Alt Grup Kodu"
                  name="subMainGroupCode"
                  required
                  placeholder="SAGR-001"
                  maxLength={50}
                  icon={<Code className="w-4 h-4" />}
                  value={formData.subMainGroupCode}
                  onChange={handleChange}
                  error={errors.subMainGroupCode}
                  loading={loading}
                />
                <InputField
                  label="Alt Grup Adı"
                  name="subMainGroupName"
                  required
                  placeholder="Akıllı Telefonlar"
                  maxLength={100}
                  value={formData.subMainGroupName}
                  onChange={handleChange}
                  error={errors.subMainGroupName}
                  loading={loading}
                />
                {/* Is Active */}
                <div className="flex items-center mt-4">
                  <label className="flex items-center text-sm font-medium text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => handleChange('isActive', e.target.checked)}
                      disabled={loading}
                      className="form-checkbox h-4 w-4 text-slate-600 transition duration-150 ease-in-out"
                    />
                    <span className="ml-2">Aktif</span>
                  </label>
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

export default StockSubMainGroupModal;
