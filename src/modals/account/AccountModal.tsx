import React, { useState, useEffect } from 'react';
import { 
  Save, X, AlertCircle, User, Building, FileText, 
  Shield, Globe, DollarSign, CreditCard, Phone, Mail, MapPin
} from 'lucide-react';

export interface AccountCardFormData {
  accountCode: string;
  accountName: string;
  accountType: 'CUSTOMER' | 'SUPPLIER' | 'BOTH';
  companyName: string;
  taxNumber: string;
  taxOffice: string;
  phone: string;
  email: string;
  website: string;
  contactPerson: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  creditLimit: number;
  paymentTerm: number;
  discountRate: number;
  currency: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface AccountCard {
  id: string;
  accountCode: string;
  accountName: string;
  accountType: 'CUSTOMER' | 'SUPPLIER' | 'BOTH';
  companyName?: string;
  taxNumber?: string;
  taxOffice?: string;
  phone?: string;
  email?: string;
  website?: string;
  contactPerson?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  creditLimit?: number;
  paymentTerm?: number;
  discountRate?: number;
  currency: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  createdBy: string;
  lastUpdateAt?: string;
  lastUpdateBy?: string;
  balance: number;
  totalSales?: number;
  totalPurchases?: number;
}

export interface FormErrors {
  [key: string]: string;
}

interface AccountSlideModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: AccountCardFormData) => void;
  initialData?: AccountCard | null;
  loading?: boolean;
  errors?: FormErrors;
}

const defaultForm: AccountCardFormData = {
  accountCode: '',
  accountName: '',
  accountType: 'CUSTOMER',
  companyName: '',
  taxNumber: '',
  taxOffice: '',
  phone: '',
  email: '',
  website: '',
  contactPerson: '',
  address: '',
  city: '',
  country: 'Türkiye',
  postalCode: '',
  creditLimit: 0,
  paymentTerm: 30,
  discountRate: 0,
  currency: 'TRY',
  status: 'ACTIVE',
  riskLevel: 'LOW'
};

const AccountSlideModal: React.FC<AccountSlideModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {}
}) => {
  const [formData, setFormData] = useState<AccountCardFormData>(defaultForm);

  useEffect(() => {
    if (open && initialData) {
      setFormData({
        accountCode: initialData.accountCode,
        accountName: initialData.accountName,
        accountType: initialData.accountType,
        companyName: initialData.companyName || '',
        taxNumber: initialData.taxNumber || '',
        taxOffice: initialData.taxOffice || '',
        phone: initialData.phone || '',
        email: initialData.email || '',
        website: initialData.website || '',
        contactPerson: initialData.contactPerson || '',
        address: initialData.address || '',
        city: initialData.city || '',
        country: initialData.country || 'Türkiye',
        postalCode: initialData.postalCode || '',
        creditLimit: initialData.creditLimit || 0,
        paymentTerm: initialData.paymentTerm || 30,
        discountRate: initialData.discountRate || 0,
        currency: initialData.currency,
        status: initialData.status,
        riskLevel: initialData.riskLevel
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

  const handleChange = (name: keyof AccountCardFormData, value: string | number) => {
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
    name: keyof AccountCardFormData;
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

  const TextAreaField = ({
    label,
    name,
    required = false,
    placeholder,
    icon: Icon
  }: {
    label: string;
    name: keyof AccountCardFormData;
    required?: boolean;
    placeholder?: string;
    icon?: React.ComponentType<{ className?: string }>;
  }) => (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute top-3 left-3 pointer-events-none">
            <div className="text-gray-400">
              <Icon className="w-4 h-4" />
            </div>
          </div>
        )}
        <textarea
          value={formData[name] as string}
          onChange={(e) => handleChange(name, e.target.value)}
          placeholder={placeholder}
          disabled={loading}
          rows={3}
          className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors resize-none ${
            errors[name] ? 'border-red-300' : 'border-gray-200'
          } ${Icon ? 'pl-10' : ''}`}
        />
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
    name: keyof AccountCardFormData;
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
                  <User className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Cari Hesap Düzenle' : 'Yeni Cari Hesap Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Cari hesap bilgilerini güncelleyin' : 'Yeni cari hesap oluşturun'}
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
              
              {/* Basic Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Temel Bilgiler</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Cari Kodu"
                    name="accountCode"
                    required
                    placeholder="CUS-001"
                    icon={CreditCard}
                  />
                  <InputField
                    label="Cari Adı"
                    name="accountName"
                    required
                    placeholder="ABC Teknoloji Ltd."
                    icon={User}
                  />
                  <SelectField
                    label="Cari Tipi"
                    name="accountType"
                    required
                    icon={Shield}
                    options={[
                      { value: 'CUSTOMER', label: 'Müşteri' },
                      { value: 'SUPPLIER', label: 'Tedarikçi' },
                      { value: 'BOTH', label: 'Her İkisi' }
                    ]}
                  />
                  <InputField
                    label="Şirket Adı"
                    name="companyName"
                    placeholder="Tam şirket adı"
                    icon={Building}
                  />
                  <InputField
                    label="İletişim Kişisi"
                    name="contactPerson"
                    placeholder="Yetkili kişi adı"
                    icon={User}
                  />
                  <SelectField
                    label="Durum"
                    name="status"
                    icon={Shield}
                    options={[
                      { value: 'ACTIVE', label: 'Aktif' },
                      { value: 'INACTIVE', label: 'Pasif' },
                      { value: 'BLOCKED', label: 'Blokeli' }
                    ]}
                  />
                </div>
              </div>

              {/* Tax Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <FileText className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Vergi Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Vergi Numarası"
                    name="taxNumber"
                    placeholder="10 haneli vergi numarası"
                    icon={FileText}
                  />
                  <InputField
                    label="Vergi Dairesi"
                    name="taxOffice"
                    placeholder="Vergi dairesi adı"
                    icon={Building}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Phone className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">İletişim Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Telefon"
                    name="phone"
                    placeholder="+90 212 555 0101"
                    icon={Phone}
                  />
                  <InputField
                    label="E-posta"
                    name="email"
                    type="email"
                    placeholder="info@example.com"
                    icon={Mail}
                  />
                  <InputField
                    label="Web Sitesi"
                    name="website"
                    placeholder="www.example.com"
                    icon={Globe}
                  />
                  <InputField
                    label="Posta Kodu"
                    name="postalCode"
                    placeholder="34000"
                    icon={MapPin}
                  />
                  <InputField
                    label="Şehir"
                    name="city"
                    placeholder="İstanbul"
                    icon={MapPin}
                  />
                  <SelectField
                    label="Ülke"
                    name="country"
                    icon={Globe}
                    options={[
                      { value: 'Türkiye', label: 'Türkiye' },
                      { value: 'Almanya', label: 'Almanya' },
                      { value: 'Fransa', label: 'Fransa' },
                      { value: 'İngiltere', label: 'İngiltere' },
                      { value: 'ABD', label: 'ABD' }
                    ]}
                  />
                </div>
                <div className="mt-4">
                  <TextAreaField
                    label="Adres"
                    name="address"
                    placeholder="Tam adres bilgisi..."
                    icon={MapPin}
                  />
                </div>
              </div>

              {/* Financial Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <DollarSign className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Finansal Bilgiler</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <InputField
                    label="Kredi Limiti"
                    name="creditLimit"
                    type="number"
                    placeholder="0"
                    icon={DollarSign}
                  />
                  <InputField
                    label="Ödeme Vadesi (Gün)"
                    name="paymentTerm"
                    type="number"
                    placeholder="30"
                    icon={DollarSign}
                  />
                  <InputField
                    label="İskonto Oranı (%)"
                    name="discountRate"
                    type="number"
                    placeholder="0"
                    icon={DollarSign}
                  />
                  <SelectField
                    label="Para Birimi"
                    name="currency"
                    icon={DollarSign}
                    options={[
                      { value: 'TRY', label: 'TRY - Türk Lirası' },
                      { value: 'USD', label: 'USD - ABD Doları' },
                      { value: 'EUR', label: 'EUR - Euro' },
                      { value: 'GBP', label: 'GBP - İngiliz Sterlini' }
                    ]}
                  />
                  <SelectField
                    label="Risk Seviyesi"
                    name="riskLevel"
                    icon={Shield}
                    options={[
                      { value: 'LOW', label: 'Düşük Risk' },
                      { value: 'MEDIUM', label: 'Orta Risk' },
                      { value: 'HIGH', label: 'Yüksek Risk' }
                    ]}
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

export default AccountSlideModal;