import React, { useState, useEffect } from 'react';
import { 
  Save, X, AlertCircle, Package, Building2, Hash, Calculator, 
  Users, TrendingUp, Tag, FileText
} from 'lucide-react';

export interface StockFormData {
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  name: string;
  code: string;
  type: string;
  unit: string;
  taxRate: number;
  mainGroupId: string;
  subGroupId: string;
  categoryId: string;
  isActive: boolean;
  branchCode: string;
  companyCode: string;
}

export interface StockResponse {
  id: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string;
  name: string;
  code: string;
  type: string;
  unit: string;
  taxRate: number;
  mainGroupId: string;
  subGroupId: string;
  categoryId: string;
  isActive: boolean;
  branchCode: string;
  companyCode: string;
}

export interface FormErrors {
  [key: string]: string;
}

interface StockModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: StockFormData) => void;
  initialData?: StockResponse | null;
  loading?: boolean;
  errors?: FormErrors;
}

const defaultForm: StockFormData = {
  menuId: '',
  mainMenuId: '',
  createdUserId: '',
  name: '',
  code: '',
  type: 'PRODUCT',
  unit: 'ADET',
  taxRate: 18,
  mainGroupId: '',
  subGroupId: '',
  categoryId: '',
  isActive: true,
  branchCode: '',
  companyCode: ''
};

const StockModal: React.FC<StockModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {}
}) => {
  const [formData, setFormData] = useState<StockFormData>(defaultForm);

  useEffect(() => {
    if (open && initialData) {
      setFormData({
        menuId: initialData.menuId,
        mainMenuId: initialData.mainMenuId,
        createdUserId: initialData.createdUserId,
        name: initialData.name,
        code: initialData.code,
        type: initialData.type,
        unit: initialData.unit,
        taxRate: initialData.taxRate,
        mainGroupId: initialData.mainGroupId,
        subGroupId: initialData.subGroupId,
        categoryId: initialData.categoryId,
        isActive: initialData.isActive,
        branchCode: initialData.branchCode,
        companyCode: initialData.companyCode
      });
    } else if (open && !initialData) {
      setFormData(defaultForm);
    }
  }, [open, initialData]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  // ESC key handler
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const handleChange = (name: keyof StockFormData, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const InputField = ({
    label,
    name,
    type = 'text',
    required = false,
    placeholder,
    icon: Icon,
    children
  }: {
    label: string;
    name: keyof StockFormData;
    type?: string;
    required?: boolean;
    placeholder?: string;
    icon?: React.ComponentType<{ className?: string }>;
    children?: React.ReactNode;
  }) => (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="text-gray-400">
              <Icon className="w-4 h-4" />
            </div>
          </div>
        )}
        {children || (
          <input
            type={type}
            value={formData[name] as string | number}
            onChange={(e) => handleChange(name, type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
            placeholder={placeholder}
            disabled={loading}
            className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
              errors[name] ? 'border-red-300' : 'border-gray-200'
            } ${Icon ? 'pl-10' : ''}`}
          />
        )}
      </div>
      {errors[name] && (
        <div className="flex items-center text-xs text-red-600">
          <AlertCircle className="w-3 h-3 mr-1" />
          {errors[name]}
        </div>
      )}
    </div>
  );

  const SelectField = ({
    label,
    name,
    required = false,
    icon: Icon,
    options
  }: {
    label: string;
    name: keyof StockFormData;
    required?: boolean;
    icon?: React.ComponentType<{ className?: string }>;
    options: { value: string; label: string }[];
  }) => (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="text-gray-400">
              <Icon className="w-4 h-4" />
            </div>
          </div>
        )}
        <select
          value={formData[name] as string}
          onChange={(e) => handleChange(name, e.target.value)}
          disabled={loading}
          className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
            errors[name] ? 'border-red-300' : 'border-gray-200'
          } ${Icon ? 'pl-10' : ''}`}
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {errors[name] && (
        <div className="flex items-center text-xs text-red-600">
          <AlertCircle className="w-3 h-3 mr-1" />
          {errors[name]}
        </div>
      )}
    </div>
  );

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
                <Package className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Stok Kartı Düzenle' : 'Yeni Stok Kartı Ekle'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Stok kartı bilgilerini güncelleyin' : 'Yeni stok kartı oluşturun'}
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
            
            {/* System Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <FileText className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Sistem Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputField
                  label="Menu ID"
                  name="menuId"
                  required
                  placeholder="menu-001"
                  icon={FileText}
                />
                <InputField
                  label="Ana Menu ID"
                  name="mainMenuId"
                  required
                  placeholder="main-menu-001"
                  icon={FileText}
                />
                <InputField
                  label="Oluşturan ID"
                  name="createdUserId"
                  required
                  placeholder="user-001"
                  icon={Users}
                />
              </div>
            </div>

            {/* Stock Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Package className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Stok Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Stok Adı"
                  name="name"
                  required
                  placeholder="Ürün adı"
                  icon={Package}
                />
                <InputField
                  label="Stok Kodu"
                  name="code"
                  required
                  placeholder="STK001"
                  icon={Hash}
                />
                <SelectField
                  label="Stok Tipi"
                  name="type"
                  required
                  icon={Tag}
                  options={[
                    { value: 'PRODUCT', label: 'Ürün' },
                    { value: 'MATERIAL', label: 'Malzeme' },
                    { value: 'SERVICE', label: 'Hizmet' },
                    { value: 'SEMI_PRODUCT', label: 'Yarı Mamul' }
                  ]}
                />
                <SelectField
                  label="Birim"
                  name="unit"
                  required
                  icon={Hash}
                  options={[
                    { value: 'ADET', label: 'Adet' },
                    { value: 'KG', label: 'Kg' },
                    { value: 'LT', label: 'Litre' },
                    { value: 'SAAT', label: 'Saat' },
                    { value: 'M', label: 'Metre' },
                    { value: 'M2', label: 'Metrekare' }
                  ]}
                />
              </div>
            </div>

            {/* Groups and Category */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Tag className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Grup ve Kategori</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputField
                  label="Ana Grup ID"
                  name="mainGroupId"
                  required
                  placeholder="group-001"
                  icon={Tag}
                />
                <InputField
                  label="Alt Grup ID"
                  name="subGroupId"
                  required
                  placeholder="sub-group-001"
                  icon={Tag}
                />
                <InputField
                  label="Kategori ID"
                  name="categoryId"
                  required
                  placeholder="cat-001"
                  icon={Tag}
                />
              </div>
            </div>

            {/* Tax and Status */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Calculator className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">KDV ve Durum</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="KDV Oranı (%)"
                  name="taxRate"
                  type="number"
                  required
                  placeholder="18"
                  icon={Calculator}
                />
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Durum <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <div className="text-gray-400">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    </div>
                    <select
                      value={formData.isActive.toString()}
                      onChange={(e) => handleChange('isActive', e.target.value === 'true')}
                      disabled={loading}
                      className="w-full border rounded-lg px-3 py-2 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors border-gray-200"
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Pasif</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Organization Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Building2 className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Organizasyon</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Şube Kodu"
                  name="branchCode"
                  required
                  placeholder="001"
                  icon={Building2}
                />
                <InputField
                  label="Şirket Kodu"
                  name="companyCode"
                  required
                  placeholder="001"
                  icon={Users}
                />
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

export default StockModal; 