import React, { useEffect, useMemo, useState } from 'react';
import { X, Save, AlertCircle, MapPin } from 'lucide-react';
import type { AccountAddressRequestDto, AccountAddressResponseDto } from '../../types/accountAddress';
import type { AccountResponseDto } from '../../types/account';
import type { AdressCountryResponseDto } from '../../types/adressCountry';
import type { AdressCityResponseDto } from '../../types/adressCity';
import type { AdressTownResponseDto } from '../../types/adressTown';
import { useAuth } from '../../context';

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
  /**
   * Optional: when creating a new address, preselect account.
   */
  defaultAccountId?: string;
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
  defaultAccountId,
}) => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const initialCountryId = useMemo(() => {
    if (initialData?.adressCountryId) return initialData.adressCountryId;
    return '';
  }, [initialData]);

  const initialCityId = useMemo(() => {
    if (initialData?.adressCityId) return initialData.adressCityId;
    return '';
  }, [initialData]);

  const [formData, setFormData] = useState<AccountAddressRequestDto>({
    accountadressOrder: 1,
    accountAdres: '',
    adresspostCode: '',
    adressNumber: '',
    adressDescription: '',
    adressEinvoice: '',
    adressEdispatch: '',
    isActive: true,
    companyId,
    branchId,
    accountId: defaultAccountId || '',
    adressCountryId: '',
    adressCityId: '',
    adressTownId: '',
  });

  useEffect(() => {
    if (!open) return;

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
        companyId: initialData.companyId || companyId,
        branchId: initialData.branchId || branchId,
        accountId: initialData.accountId,
        adressCountryId: initialData.adressCountryId || '',
        adressCityId: initialData.adressCityId || '',
        adressTownId: initialData.adressTownId || '',
        subMenuId: initialData.subMenuId,
      });
    } else {
      setFormData({
        accountadressOrder: 1,
        accountAdres: '',
        adresspostCode: '',
        adressNumber: '',
        adressDescription: '',
        adressEinvoice: '',
        adressEdispatch: '',
        isActive: true,
        companyId,
        branchId,
        accountId: defaultAccountId || '',
        adressCountryId: '',
        adressCityId: '',
        adressTownId: '',
      });
    }
  }, [open, initialData, companyId, branchId, defaultAccountId]);

  // When editing: load cities/towns for existing selections
  useEffect(() => {
    if (!open) return;
    if (!initialData) return;
    if (initialCountryId) onCountryChange(initialCountryId);
  }, [open, initialData, initialCountryId, onCountryChange]);

  useEffect(() => {
    if (!open) return;
    if (!initialData) return;
    if (initialCityId) onCityChange(initialCityId);
  }, [open, initialData, initialCityId, onCityChange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!open) return null;

  const cityOptions = (cities || []).filter(c => {
    // backend field: countryId, legacy: adressCountryId
    const cCountryId = c.countryId || c.adressCountryId;
    return !formData.adressCountryId || cCountryId === formData.adressCountryId;
  });

  const townOptions = (towns || []).filter(t => {
    const tCityId = t.cityId || t.adressCityId;
    return !formData.adressCityId || tCityId === formData.adressCityId;
  });

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000]"
        onClick={onClose}
        aria-label="Kapat"
      />

      {/* Slide Modal */}
      <div className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl z-[100001]">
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
                <p className="text-sm text-gray-500">Cari adres bilgilerini girin</p>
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
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Adres Bilgileri</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Cari Hesap <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.accountId}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountId: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  >
                    <option value="">Seçiniz...</option>
                    {accounts.map(a => (
                      <option key={a.accountId} value={a.accountId}>
                        {a.accountName} {a.accountSurname}
                      </option>
                    ))}
                  </select>
                  {errors['accountId'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['accountId']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Adres Sırası <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.accountadressOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountadressOrder: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    min={1}
                  />
                  {errors['accountadressOrder'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['accountadressOrder']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Ülke <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.adressCountryId || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, adressCountryId: val, adressCityId: '', adressTownId: '' }));
                      onCountryChange(val);
                    }}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  >
                    <option value="">Seçiniz...</option>
                    {countries.map(c => {
                      const id = c.countryId || c.adressCountryId || '';
                      return (
                        <option key={id} value={id}>
                          {c.countryName}
                        </option>
                      );
                    })}
                  </select>
                  {errors['adressCountryId'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['adressCountryId']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Şehir <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.adressCityId || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, adressCityId: val, adressTownId: '' }));
                      onCityChange(val);
                    }}
                    disabled={!formData.adressCountryId}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors disabled:bg-gray-50"
                  >
                    <option value="">Seçiniz...</option>
                    {cityOptions.map(c => {
                      const id = c.cityId || c.adressCityId || '';
                      return (
                        <option key={id} value={id}>
                          {c.cityName}
                        </option>
                      );
                    })}
                  </select>
                  {errors['adressCityId'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['adressCityId']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    İlçe <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.adressTownId || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, adressTownId: e.target.value }))}
                    disabled={!formData.adressCityId}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors disabled:bg-gray-50"
                  >
                    <option value="">Seçiniz...</option>
                    {townOptions.map(t => {
                      const id = t.townId || t.adressTownId || '';
                      return (
                        <option key={id} value={id}>
                          {t.townName}
                        </option>
                      );
                    })}
                  </select>
                  {errors['adressTownId'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['adressTownId']}
                    </div>
                  )}
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700">Adres</label>
                  <textarea
                    value={formData.accountAdres || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountAdres: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    rows={3}
                    placeholder="Sokak, cadde, bina no..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Posta Kodu</label>
                  <input
                    value={formData.adresspostCode || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, adresspostCode: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Adres Numarası</label>
                  <input
                    value={formData.adressNumber || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, adressNumber: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700">Açıklama</label>
                  <input
                    value={formData.adressDescription || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, adressDescription: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    placeholder="Ev / İş / Şube..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">E-Fatura</label>
                  <input
                    value={formData.adressEinvoice || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, adressEinvoice: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">E-İrsaliye</label>
                  <input
                    value={formData.adressEdispatch || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, adressEdispatch: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Durum</label>
                  <select
                    value={formData.isActive ? 'true' : 'false'}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.value === 'true' }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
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
              {loading && <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>}
              <Save className="w-3 h-3 mr-1" />
              {initialData ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountAddressNewModal;