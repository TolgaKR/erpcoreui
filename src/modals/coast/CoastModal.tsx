import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, Building2, Users, Hash } from 'lucide-react';
import { CostMainGroupRequestDto, CostMainGroupResponseDto } from '../../types/costMainGroup';

interface FormErrors {
  [key: string]: string;
}

interface CostMainGroupModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: CostMainGroupRequestDto) => void;
  initialData: CostMainGroupResponseDto | null;
  loading: boolean;
  errors: FormErrors;
}

const CostMainGroupModal: React.FC<CostMainGroupModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors
}) => {
  const [formData, setFormData] = useState<CostMainGroupRequestDto>({
    mainGroupCode: '',
    mainGroupName: '',
    isActive: true,
    companyId: '',
    branchId: '',
    subMenuId: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        mainGroupCode: initialData.mainGroupCode,
        mainGroupName: initialData.mainGroupName,
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        subMenuId: initialData.subMenuId || ''
      });
    } else {
      setFormData({
        mainGroupCode: '',
        mainGroupName: '',
        isActive: true,
        companyId: '',
        branchId: '',
        subMenuId: ''
      });
    }
  }, [initialData]);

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
    children,
    helpText,
    icon
  }: {
    label: string;
    name: keyof CostMainGroupRequestDto;
    type?: string;
    required?: boolean;
    placeholder?: string;
    children?: React.ReactNode;
    helpText?: string;
    icon?: React.ReactNode;
  }) => (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children || (
        type === 'textarea' ? (
          <textarea
            value={formData[name] as string}
            onChange={(e) => setFormData({...formData, [name]: e.target.value})}
            placeholder={placeholder}
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors resize-none"
          />
        ) : (
          <div className="relative">
            {icon && (
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                {icon}
              </div>
            )}
            <input
              type={type}
              value={formData[name] as string}
              onChange={(e) => setFormData({...formData, [name]: e.target.value})}
              placeholder={placeholder}
              className={`w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                icon ? 'pl-10' : ''
              }`}
            />
          </div>
        )
      )}
      {errors[name] && (
        <div className="flex items-center text-xs text-red-600">
          <AlertCircle className="w-3 h-3 mr-1" />
          {errors[name]}
        </div>
      )}
      {helpText && !errors[name] && (
        <p className="text-xs text-gray-500">{helpText}</p>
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
                <Building2 className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Maliyet Ana Grup Düzenle' : 'Yeni Maliyet Ana Grup'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Maliyet ana grup bilgilerini güncelleyin' : 'Yeni maliyet ana grup oluşturun'}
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
            {/* Cost Main Group Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Building2 className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Maliyet Ana Grup Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <InputField
                  label="Ana Grup Kodu"
                  name="mainGroupCode"
                  required
                  placeholder="MAG-001"
                  icon={<Hash className="w-4 h-4" />}
                />
                <InputField
                  label="Ana Grup Adı"
                  name="mainGroupName"
                  required
                  placeholder="Yönetimsel Maliyetler"
                  icon={<Building2 className="w-4 h-4" />}
                />
              </div>
              <InputField
                label="Alt Menü ID"
                name="subMenuId"
                placeholder="SUBMENU-001"
                helpText="İsteğe bağlı alt menü kimliği"
                icon={<Hash className="w-4 h-4" />}
              />
            </div>

            {/* Organization Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Building2 className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Organizasyon Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Şirket ID"
                  name="companyId"
                  required
                  placeholder="UUID-Şirket"
                  icon={<Building2 className="w-4 h-4" />}
                />
                <InputField
                  label="Şube ID"
                  name="branchId"
                  required
                  placeholder="UUID-Şube"
                  icon={<Building2 className="w-4 h-4" />}
                />
              </div>
            </div>

            {/* Status */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Hash className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Durum Ayarları</h4>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">
                  Durum <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.isActive.toString()}
                  onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                >
                  <option value="true">Aktif</option>
                  <option value="false">Pasif</option>
                </select>
                <p className="text-xs text-gray-500 mt-2">Pasif gruplar sistem içinde kullanılamaz</p>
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

export default CostMainGroupModal;
