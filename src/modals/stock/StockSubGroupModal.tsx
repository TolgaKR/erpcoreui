import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle, Layers, Building, Users, Hash, Eye, ArrowRight } from 'lucide-react';

export interface StockSubGroupFormData {
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  mainGroupCode: string;
  name: string;
  branchCode: string;
  companyCode: string;
}

export interface FormErrors {
  [key: string]: string;
}

interface MainGroup {
  code: string;
  name: string;
}

interface StockSubGroupModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: StockSubGroupFormData) => void;
  initialData?: StockSubGroupFormData | null;
  loading?: boolean;
  errors?: FormErrors;
  mainGroups: MainGroup[];
}

const defaultForm: StockSubGroupFormData = {
  menuId: '',
  mainMenuId: '',
  createdUserId: '',
  mainGroupCode: '',
  name: '',
  branchCode: '',
  companyCode: ''
};

const StockSubGroupModal: React.FC<StockSubGroupModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {},
  mainGroups
}) => {
  const [formData, setFormData] = useState<StockSubGroupFormData>(defaultForm);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData(defaultForm);
    }
  }, [initialData]);

  const handleChange = (name: keyof StockSubGroupFormData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const getMainGroupName = (code: string) => {
    const mainGroup = mainGroups.find(mg => mg.code === code);
    return mainGroup ? mainGroup.name : code;
  };

  const getSubGroupIcon = (mainGroupCode: string, subGroupName: string) => {
    const lowerName = subGroupName.toLowerCase();
    const lowerMainGroup = mainGroupCode.toLowerCase();
    
    if (lowerMainGroup.includes('elc')) {
      if (lowerName.includes('telefon')) return '📱';
      if (lowerName.includes('laptop') || lowerName.includes('bilgisayar')) return '💻';
      return '🔌';
    }
    if (lowerMainGroup.includes('fur')) {
      if (lowerName.includes('yatak')) return '🛏️';
      if (lowerName.includes('oturma')) return '🛋️';
      return '🪑';
    }
    if (lowerMainGroup.includes('clt')) {
      if (lowerName.includes('erkek')) return '👔';
      if (lowerName.includes('kadın')) return '👗';
      return '👕';
    }
    if (lowerMainGroup.includes('fod')) {
      if (lowerName.includes('süt')) return '🥛';
      if (lowerName.includes('çikolata')) return '🍫';
      return '🍕';
    }
    if (lowerMainGroup.includes('aut')) return '🛢️';
    if (lowerMainGroup.includes('hlt')) return '🧴';
    if (lowerMainGroup.includes('spr')) return '⚽';
    if (lowerMainGroup.includes('bok')) return '📚';
    return '📦';
  };

  const InputField = ({ 
    label, 
    name, 
    type = 'text', 
    required = false, 
    placeholder,
    children,
    icon
  }: {
    label: string;
    name: keyof StockSubGroupFormData;
    type?: string;
    required?: boolean;
    placeholder?: string;
    children?: React.ReactNode;
    icon?: React.ReactNode;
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
            value={formData[name]}
            onChange={(e) => handleChange(name, e.target.value)}
            placeholder={placeholder}
            className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
              errors[name] ? 'border-red-300' : 'border-gray-200'
            } ${icon ? 'pl-10' : ''}`}
          />
        </div>
      )}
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
                <Layers className="w-5 h-5 text-gray-600" />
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
            {/* System Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Hash className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Sistem Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Menu ID"
                  name="menuId"
                  required
                  placeholder="menu-ssg-001"
                  icon={<Hash className="w-4 h-4" />}
                />
                <InputField
                  label="Ana Menu ID"
                  name="mainMenuId"
                  required
                  placeholder="main-menu-stk-001"
                  icon={<Hash className="w-4 h-4" />}
                />
              </div>
              <div className="mt-4">
                <InputField
                  label="Oluşturan Kullanıcı ID"
                  name="createdUserId"
                  required
                  placeholder="user-001"
                  icon={<Users className="w-4 h-4" />}
                />
              </div>
            </div>

            {/* Sub Group Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Layers className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Alt Grup Bilgileri</h4>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Ana Grup Kodu <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.mainGroupCode}
                    onChange={(e) => handleChange('mainGroupCode', e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                      errors.mainGroupCode ? 'border-red-300' : 'border-gray-200'
                    }`}
                  >
                    <option value="">Ana grup seçiniz...</option>
                    {mainGroups.map(mg => (
                      <option key={mg.code} value={mg.code}>
                        {mg.code} - {mg.name}
                      </option>
                    ))}
                  </select>
                  {errors.mainGroupCode && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.mainGroupCode}
                    </div>
                  )}
                </div>
                <InputField
                  label="Alt Grup Adı"
                  name="name"
                  required
                  placeholder="Akıllı Telefonlar"
                />
              </div>
            </div>

            {/* Organization Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Building className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Organizasyon Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Şube Kodu"
                  name="branchCode"
                  required
                  placeholder="001"
                  icon={<Building className="w-4 h-4" />}
                />
                <InputField
                  label="Şirket Kodu"
                  name="companyCode"
                  required
                  placeholder="001"
                  icon={<Building className="w-4 h-4" />}
                />
              </div>
            </div>

            {/* Preview Section */}
            {formData.mainGroupCode && formData.name && (
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Eye className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Önizleme</h4>
                </div>
                <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200">
                  <div className="text-xl mr-3">
                    {getSubGroupIcon(formData.mainGroupCode, formData.name)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{formData.name}</div>
                    <div className="text-xs text-gray-600">
                      Ana Grup: {getMainGroupName(formData.mainGroupCode)}
                    </div>
                    <div className="text-xs text-gray-500 font-mono">
                      {formData.mainGroupCode} <ArrowRight className="w-3 h-3 inline mx-1" /> {formData.menuId}
                    </div>
                  </div>
                </div>
              </div>
            )}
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

export default StockSubGroupModal;
