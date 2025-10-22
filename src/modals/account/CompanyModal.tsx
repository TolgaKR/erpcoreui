import React, { useState, useEffect } from 'react';
import { 
  Save, X, AlertCircle, Building, FileText, 
  Shield, Globe, Phone, Mail, MapPin
} from 'lucide-react';

export interface CompanyCardFormData {
  companyCode: string;
  companyName: string;
  parentCompanyId?: string;
  taxNumber?: string;
  taxOffice?: string;
  address?: string;
  phoneNumber?: string;
  postCode?: string;
  email?: string;
  website?: string;
  fax?: string;
  isActive?: boolean;
}

export interface CompanyCard {
  companyId: string;
  companyCode: string;
  companyName: string;
  parentCompanyId?: string;
  parentCompanyName?: string;
  taxNumber?: string;
  taxOffice?: string;
  address?: string;
  phoneNumber?: string;
  postCode?: string;
  email?: string;
  website?: string;
  fax?: string;
  isActive?: boolean;
  createdAt?: string;
  createdBy?: string;
  lastUpdateAt?: string;
  lastUpdateBy?: string;
}

export interface FormErrors {
  [key: string]: string;
}

interface CompanySlideModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: CompanyCardFormData) => void;
  initialData?: CompanyCard | null;
  loading?: boolean;
  errors?: FormErrors;
}

const defaultForm: CompanyCardFormData = {
  companyCode: '',
  companyName: '',
  parentCompanyId: undefined,
  taxNumber: '',
  taxOffice: '',
  address: '',
  phoneNumber: '',
  postCode: '',
  email: '',
  website: '',
  fax: '',
  isActive: true
};

const CompanySlideModal: React.FC<CompanySlideModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {}
}) => {
  const [formData, setFormData] = useState<CompanyCardFormData>(defaultForm);

  useEffect(() => {
    if (initialData) {
      setFormData({
        companyCode: initialData.companyCode,
        companyName: initialData.companyName,
        parentCompanyId: initialData.parentCompanyId,
        taxNumber: initialData.taxNumber || '',
        taxOffice: initialData.taxOffice || '',
        address: initialData.address || '',
        phoneNumber: initialData.phoneNumber || '',
        postCode: initialData.postCode || '',
        email: initialData.email || '',
        website: initialData.website || '',
        fax: initialData.fax || '',
        isActive: initialData.isActive ?? true
      });
    } else {
      setFormData(defaultForm);
    }
  }, [initialData, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleInputChange = (field: keyof CompanyCardFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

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
                <Building className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Şirket Kartını Düzenle' : 'Yeni Şirket Kartı Ekle'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Şirket kartı bilgilerini güncelleyin' : 'Yeni şirket kartı oluşturun'}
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
            {/* Şirket Bilgileri */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Building className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Şirket Bilgileri</h4>
              </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Şirket Kodu *
                    </label>
                    <input
                      type="text"
                      value={formData.companyCode}
                      onChange={(e) => handleInputChange('companyCode', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md text-sm ${
                        errors.companyCode ? 'border-red-500' : 'border-gray-300'
                      } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                      placeholder="Şirket kodu giriniz"
                    />
                    {errors.companyCode && (
                      <p className="text-red-500 text-xs mt-1">{errors.companyCode}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Şirket Adı *
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md text-sm ${
                        errors.companyName ? 'border-red-500' : 'border-gray-300'
                      } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                      placeholder="Şirket adı giriniz"
                    />
                    {errors.companyName && (
                      <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>
                    )}
                  </div>
                </div>
              </div>

            {/* Vergi Bilgileri */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <FileText className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Vergi Bilgileri</h4>
              </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Vergi Numarası
                    </label>
                    <input
                      type="text"
                      value={formData.taxNumber}
                      onChange={(e) => handleInputChange('taxNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Vergi numarası giriniz"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Vergi Dairesi
                    </label>
                    <input
                      type="text"
                      value={formData.taxOffice}
                      onChange={(e) => handleInputChange('taxOffice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Vergi dairesi giriniz"
                    />
                  </div>
                </div>
              </div>

            {/* İletişim Bilgileri */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Phone className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">İletişim Bilgileri</h4>
              </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Telefon
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Telefon numarası giriniz"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      E-posta
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md text-sm ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                      placeholder="E-posta adresi giriniz"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Web Sitesi
                    </label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Web sitesi giriniz"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fax
                    </label>
                    <input
                      type="tel"
                      value={formData.fax}
                      onChange={(e) => handleInputChange('fax', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Fax numarası giriniz"
                    />
                  </div>
                </div>
              </div>

            {/* Adres Bilgileri */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <MapPin className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Adres Bilgileri</h4>
              </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adres
                    </label>
                    <textarea
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Adres giriniz"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Posta Kodu
                      </label>
                      <input
                        type="text"
                        value={formData.postCode}
                        onChange={(e) => handleInputChange('postCode', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Posta kodu giriniz"
                      />
                    </div>
                  </div>
                </div>
              </div>

            {/* Durum */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Shield className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Durum</h4>
              </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => handleInputChange('isActive', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                    Aktif
                  </label>
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-white px-6 py-4 border-t border-gray-200 sticky bottom-0">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Kaydediliyor...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Save className="w-4 h-4 mr-2" />
                    {initialData ? 'Güncelle' : 'Kaydet'}
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  };

export default CompanySlideModal;
