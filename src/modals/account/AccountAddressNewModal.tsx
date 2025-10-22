import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, AlertCircle, MapPin, Building2, Hash, Home, Phone, Mail, User } from 'lucide-react';
import { AccountAddressResponseDto, AccountAddressRequestDto } from '../../types/accountAddress';
import { AccountResponseDto } from '../../types/account';
import { AdressCountryResponseDto } from '../../types/adressCountry';
import { AdressCityResponseDto } from '../../types/adressCity';
import { AdressTownResponseDto } from '../../types/adressTown';

interface FormErrors {
  [key: string]: string;
}

interface AccountAddressNewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: AccountAddressRequestDto) => void;
  initialData: AccountAddressResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  accounts: AccountResponseDto[];
  countries: AdressCountryResponseDto[];
  cities: AdressCityResponseDto[];
  towns: AdressTownResponseDto[];
  onCountryChange: (countryId: string) => void;
  onCityChange: (cityId: string) => void;
}

const AccountAddressNewModal: React.FC<AccountAddressNewModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  accounts,
  countries,
  cities,
  towns,
  onCountryChange,
  onCityChange,
}) => {
  const [formData, setFormData] = useState<AccountAddressRequestDto>({
    accountadressOrder: 0,
    accountAdres: '',
    adresspostCode: '',
    adressNumber: '',
    adressDescription: '',
    adressEinvoice: '',
    adressEdispatch: '',
    isActive: true,
    companyId: 'YOUR_COMPANY_ID',
    branchId: 'YOUR_BRANCH_ID',
    accountId: '',
    subMenuId: undefined,
    adressCountryId: undefined,
    adressCityId: undefined,
    adressTownId: undefined,
  });

  // Centralized input change handler
  const handleInputChange = useCallback((field: keyof AccountAddressRequestDto, value: string | number | boolean | undefined) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };

      // Ülke değiştiğinde şehir ve ilçe seçimlerini sıfırla ve şehirleri yükle
      if (field === 'adressCountryId') {
        onCountryChange(value as string);
        newData.adressCityId = undefined;
        newData.adressTownId = undefined;
      }
      // Şehir değiştiğinde ilçe seçimini sıfırla ve ilçeleri yükle
      else if (field === 'adressCityId') {
        onCityChange(value as string);
        newData.adressTownId = undefined;
      }

      return newData;
    });
  }, [onCountryChange, onCityChange]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        accountadressOrder: initialData.accountadressOrder,
        accountAdres: initialData.accountAdres || '',
        adresspostCode: initialData.adresspostCode || '',
        adressNumber: initialData.adressNumber || '',
        adressDescription: initialData.adressDescription || '',
        adressEinvoice: initialData.adressEinvoice || '',
        adressEdispatch: initialData.adressEdispatch || '',
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        accountId: initialData.accountId,
        subMenuId: initialData.subMenuId || undefined,
        adressCountryId: initialData.adressCountryId || undefined,
        adressCityId: initialData.adressCityId || undefined,
        adressTownId: initialData.adressTownId || undefined,
      });
    } else {
      setFormData({
        accountadressOrder: 0,
        accountAdres: '',
        adresspostCode: '',
        adressNumber: '',
        adressDescription: '',
        adressEinvoice: '',
        adressEdispatch: '',
        isActive: true,
        companyId: 'YOUR_COMPANY_ID',
        branchId: 'YOUR_BRANCH_ID',
        accountId: '',
        subMenuId: undefined,
        adressCountryId: undefined,
        adressCityId: undefined,
        adressTownId: undefined,
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleClose = () => {
    onClose();
  };

  const InputField = ({
    label,
    name,
    type = 'text',
    required = false,
    placeholder,
    children,
    helpText,
    icon,
  }: {
    label: string;
    name: keyof AccountAddressRequestDto;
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
            value={formData[name] as string | number | boolean | undefined | null || ''}
            onChange={(e) => {
              const value = type === 'checkbox' ? e.target.checked : e.target.value;
              handleInputChange(name, value);
            }}
            placeholder={placeholder}
            className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${errors[name] ? 'border-red-300' : 'border-gray-200'}
            ${icon ? 'pl-10' : ''}`}
            required={required}
          />
        </div>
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
                  <MapPin className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Adres Düzenle' : 'Yeni Adres Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Adres bilgilerini güncelleyin' : 'Yeni adres oluşturun'}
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
              {/* Address Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <MapPin className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Adres Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    label="Adres Sırası"
                    name="accountadressOrder"
                    type="number"
                    required
                    placeholder="1"
                    icon={<Hash className="w-4 h-4" />}
                  />
                  <InputField
                    label="Cari Hesap"
                    name="accountId"
                    required
                    icon={<User className="w-4 h-4" />}
                  >
                    <select
                      name="accountId"
                      value={formData.accountId}
                      onChange={(e) => handleInputChange('accountId', e.target.value)}
                      className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${errors.accountId ? 'border-red-300' : 'border-gray-200'}`}
                      required
                    >
                      <option value="">Seçiniz...</option>
                      {accounts.filter(account => account.accountId).map(account => (
                        <option key={account.accountId} value={account.accountId}>{account.accountName} {account.accountSurname}</option>
                      ))}
                    </select>
                  </InputField>
                </div>
                <div className="grid grid-cols-1 gap-4 mt-4">
                  <InputField
                    label="Adres Açıklaması"
                    name="accountAdres"
                    placeholder="Cadde, sokak, numara vb."
                    icon={<MapPin className="w-4 h-4" />}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <InputField
                    label="Ülke"
                    name="adressCountryId"
                    required
                    icon={<Building2 className="w-4 h-4" />}
                  >
                    <select
                      name="adressCountryId"
                      value={formData.adressCountryId || ''}
                      onChange={(e) => handleInputChange('adressCountryId', e.target.value || undefined)}
                      className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${errors.adressCountryId ? 'border-red-300' : 'border-gray-200'}`}
                      required
                    >
                      <option value="">Seçiniz...</option>
                      {countries.filter(c => c.adressCountryId).map(country => (
                        <option key={country.adressCountryId} value={country.adressCountryId}>{country.countryName}</option>
                      ))}
                    </select>
                  </InputField>
                  <InputField
                    label="Şehir"
                    name="adressCityId"
                    required
                    icon={<Building2 className="w-4 h-4" />}
                  >
                    <select
                      name="adressCityId"
                      value={formData.adressCityId || ''}
                      onChange={(e) => handleInputChange('adressCityId', e.target.value || undefined)}
                      className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${errors.adressCityId ? 'border-red-300' : 'border-gray-200'}`}
                      required
                      disabled={!formData.adressCountryId}
                    >
                      <option value="">Seçiniz...</option>
                      {cities.filter(city => city.adressCountryId === formData.adressCountryId && city.adressCityId).map(city => (
                        <option key={city.adressCityId} value={city.adressCityId}>{city.cityName}</option>
                      ))}
                    </select>
                  </InputField>
                  <InputField
                    label="İlçe"
                    name="adressTownId"
                    required
                    icon={<Home className="w-4 h-4" />}
                  >
                    <select
                      name="adressTownId"
                      value={formData.adressTownId || ''}
                      onChange={(e) => handleInputChange('adressTownId', e.target.value || undefined)}
                      className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${errors.adressTownId ? 'border-red-300' : 'border-gray-200'}`}
                      required
                      disabled={!formData.adressCityId}
                    >
                      <option value="">Seçiniz...</option>
                      {towns.filter(town => town.adressCityId === formData.adressCityId && town.adressTownId).map(town => (
                        <option key={town.adressTownId} value={town.adressTownId}>{town.townName}</option>
                      ))}
                    </select>
                  </InputField>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <InputField
                    label="Posta Kodu"
                    name="adresspostCode"
                    placeholder="34000"
                    icon={<Hash className="w-4 h-4" />}
                  />
                  <InputField
                    label="Adres Numarası"
                    name="adressNumber"
                    placeholder="123"
                    icon={<Hash className="w-4 h-4" />}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <InputField
                    label="E-Fatura Adresi (Opsiyonel)"
                    name="adressEinvoice"
                    placeholder="efatura@example.com"
                    icon={<Mail className="w-4 h-4" />}
                  />
                  <InputField
                    label="E-İrsaliye Adresi (Opsiyonel)"
                    name="adressEdispatch"
                    placeholder="eirsaliye@example.com"
                    icon={<Mail className="w-4 h-4" />}
                  />
                </div>
              </div>

              {/* Status Settings */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Hash className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Durum Ayarları</h4>
                </div>
                <div className="flex space-x-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => handleInputChange('isActive', e.target.checked)}
                      className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-xs text-gray-700">Aktif</span>
                  </label>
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

export default AccountAddressNewModal;

















