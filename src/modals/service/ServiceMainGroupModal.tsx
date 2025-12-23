import React, { useState, useEffect } from 'react';
import { AlertCircle, X, Briefcase, FileText, Users, Building2 } from 'lucide-react';

export interface ServiceMainGroupFormData {
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  branchCode: string;
  companyCode: string;
}

export interface ServiceMainGroupResponse {
  id: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  branchCode: string;
  companyCode: string;
}

interface FormErrors {
  [key: string]: string;
}

interface ServiceMainGroupModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: ServiceMainGroupFormData) => void;
  editingServiceGroup?: ServiceMainGroupResponse | null;
  isLoading?: boolean;
}

const ServiceMainGroupModal: React.FC<ServiceMainGroupModalProps> = ({
  open,
  onClose,
  onSubmit,
  editingServiceGroup,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<ServiceMainGroupFormData>({
    menuId: '',
    mainMenuId: '',
    createdUserId: '',
    code: '',
    name: '',
    description: '',
    isActive: true,
    branchCode: '',
    companyCode: ''
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Reset form when modal opens/closes or editing service group changes
  useEffect(() => {
    if (open) {
      if (editingServiceGroup) {
        setFormData({
          menuId: editingServiceGroup.menuId,
          mainMenuId: editingServiceGroup.mainMenuId,
          createdUserId: editingServiceGroup.createdUserId,
          code: editingServiceGroup.code,
          name: editingServiceGroup.name,
          description: editingServiceGroup.description,
          isActive: editingServiceGroup.isActive,
          branchCode: editingServiceGroup.branchCode,
          companyCode: editingServiceGroup.companyCode
        });
      } else {
        setFormData({
          menuId: '',
          mainMenuId: '',
          createdUserId: '',
          code: '',
          name: '',
          description: '',
          isActive: true,
          branchCode: '',
          companyCode: ''
        });
      }
      setFormErrors({});
    }
  }, [open, editingServiceGroup]);

  // Validation
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!formData.menuId.trim()) errors.menuId = 'Menu ID gereklidir';
    if (!formData.mainMenuId.trim()) errors.mainMenuId = 'Ana Menu ID gereklidir';
    if (!formData.createdUserId.trim()) errors.createdUserId = 'Oluşturan Kullanıcı ID gereklidir';
    if (!formData.code.trim()) errors.code = 'Hizmet grup kodu gereklidir';
    if (!formData.name.trim()) errors.name = 'Hizmet grup adı gereklidir';
    if (!formData.branchCode.trim()) errors.branchCode = 'Şube kodu gereklidir';
    if (!formData.companyCode.trim()) errors.companyCode = 'Şirket kodu gereklidir';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    onSubmit(formData);
  };

  const handleClose = () => {
    setFormErrors({});
    onClose();
  };

  const InputField = ({ 
    label, 
    name, 
    type = 'text', 
    required = false, 
    placeholder,
    helpText,
    icon: Icon,
    children
  }: {
    label: string;
    name: keyof ServiceMainGroupFormData;
    type?: string;
    required?: boolean;
    placeholder?: string;
    helpText?: string;
    icon?: React.ComponentType<{ className?: string }>;
    children?: React.ReactNode;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-4 w-4 text-gray-400" />
          </div>
        )}
        {children || (
          <input
            type={type}
            value={formData[name] as string}
            onChange={(e) => setFormData({...formData, [name]: e.target.value})}
            placeholder={placeholder}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500 ${
              formErrors[name] ? 'border-red-500' : 'border-gray-300'
            } ${Icon ? 'pl-10' : ''}`}
          />
        )}
      </div>
      {formErrors[name] && (
        <div className="flex items-center mt-1 text-sm text-red-600">
          <AlertCircle className="w-4 h-4 mr-1" />
          {formErrors[name]}
        </div>
      )}
      {helpText && !formErrors[name] && (
        <p className="text-xs text-gray-500 mt-1">{helpText}</p>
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
        onClick={handleClose}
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
                <Briefcase className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingServiceGroup ? 'Hizmet Grubu Düzenle' : 'Yeni Hizmet Grubu Ekle'}
                </h3>
                <p className="text-sm text-gray-500">
                  {editingServiceGroup ? 'Hizmet grubu bilgilerini güncelleyin' : 'Yeni hizmet grubu oluşturun'}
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
                  placeholder="Örn: MN-SRV-001"
                  helpText="Benzersiz menu tanımlayıcısı"
                  icon={FileText}
                />
                <InputField
                  label="Ana Menu ID"
                  name="mainMenuId"
                  required
                  placeholder="Örn: MAIN-SRV-001"
                  helpText="Üst menu referansı"
                  icon={FileText}
                />
                <InputField
                  label="Oluşturan Kullanıcı ID"
                  name="createdUserId"
                  required
                  placeholder="Örn: USER-001"
                  helpText="Sisteme kaydeden kullanıcı"
                  icon={Users}
                />
              </div>
            </div>

            {/* Service Group Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Briefcase className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Hizmet Grup Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Grup Kodu"
                  name="code"
                  required
                  placeholder="Örn: TECH001"
                  helpText="Benzersiz hizmet grup kodu"
                  icon={Briefcase}
                />
                <InputField
                  label="Grup Adı"
                  name="name"
                  required
                  placeholder="Örn: Teknoloji Hizmetleri"
                  helpText="Hizmet grubunun adı"
                  icon={Briefcase}
                />
              </div>
              <div className="mt-4">
                <InputField
                  label="Açıklama"
                  name="description"
                  placeholder="Hizmet grubu hakkında detaylı açıklama"
                  helpText="İsteğe bağlı açıklama"
                >
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Hizmet grubu hakkında detaylı açıklama"
                    rows={3}
                    className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500 resize-none ${
                      formErrors.description ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                </InputField>
              </div>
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
                  label="Şube Kodu"
                  name="branchCode"
                  required
                  placeholder="Örn: 001"
                  helpText="Şube tanımlayıcısı"
                  icon={Building2}
                />
                <InputField
                  label="Şirket Kodu"
                  name="companyCode"
                  required
                  placeholder="Örn: 001"
                  helpText="Şirket tanımlayıcısı"
                  icon={Building2}
                />
              </div>
            </div>

            {/* Status */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Durum Ayarları</h4>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                  Aktif durumda
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">Pasif gruplar sistem içinde kullanılamaz</p>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="px-4 py-2 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                {isLoading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                {editingServiceGroup ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ServiceMainGroupModal;


































































































































