import React, { useEffect, useMemo, useState } from 'react';
import { X, Save, AlertCircle, Hash, User, Plus, Trash2, MapPin, Edit2 } from 'lucide-react';
import type { AccountRequestDto, AccountResponseDto } from '../../types/account';
import type { AccountAddressRequestDto, AccountAddressResponseDto } from '../../types/accountAddress';
import type { AccountMainGroupResponseDto } from '../../types/accountMainGroup';
import type { TaxOfficeRequestDto, TaxOfficeResponseDto } from '../../types/taxOffice';
import type { AdressCountryResponseDto } from '../../types/adressCountry';
import type { AdressCityResponseDto } from '../../types/adressCity';
import type { AdressTownResponseDto } from '../../types/adressTown';
import { useAuth } from '../../context';
import { TaxOfficeService } from '../../services/taxOfficeService';

interface FormErrors {
  [key: string]: string;
}

interface AccountNewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: AccountRequestDto) => void;
  initialData: AccountResponseDto | null;
  initialAddresses?: AccountAddressResponseDto[];
  loading: boolean;
  errors: FormErrors;
  mainGroups: AccountMainGroupResponseDto[];
  taxOffices: TaxOfficeResponseDto[];
  countries: AdressCountryResponseDto[];
  cities: AdressCityResponseDto[];
  towns: AdressTownResponseDto[];
  onCountryChange: (countryId: string) => void;
  onCityChange: (cityId: string) => void;
}

const AccountNewModal: React.FC<AccountNewModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  initialAddresses,
  loading,
  errors,
  mainGroups,
  taxOffices,
  countries,
  cities,
  towns,
  onCountryChange,
  onCityChange,
}) => {
  const { user } = useAuth();

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  type AddressDraft = AccountAddressRequestDto & { accountAddressId?: string };

  const blankAccount: AccountRequestDto = useMemo(
    () => ({
      accountCode: '',
      accountName: '',
      accountSurname: '',
      taxofficeNumber: '',
      isActive: true,
      companyId,
      branchId,
      mainGroupId: '',
      taxOfficeId: '',
      addresses: [],
    }),
    [companyId, branchId]
  );

  const [formData, setFormData] = useState<AccountRequestDto>(blankAccount);
  const [taxOfficeNameInput, setTaxOfficeNameInput] = useState('');
  const [taxOfficeInlineError, setTaxOfficeInlineError] = useState<string | null>(null);
  const [addressesDraft, setAddressesDraft] = useState<AddressDraft[]>([]);

  // Address form state inside account modal
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);
  const [currentAddress, setCurrentAddress] = useState<AddressDraft>({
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
    accountId: '', // backend create after account is created
    adressCountryId: '',
    adressCityId: '',
    adressTownId: '',
  });

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      // Edit mode: addresses come from initialAddresses prop (fetched by page)
      setFormData({
        ...blankAccount,
        accountCode: initialData.accountCode,
        accountName: initialData.accountName,
        accountSurname: initialData.accountSurname,
        taxofficeNumber: initialData.taxofficeNumber || '',
        isActive: initialData.isActive,
        mainGroupId: initialData.mainGroupId || '',
        taxOfficeId: initialData.taxOfficeId || '',
        addresses: [],
      });
      setTaxOfficeNameInput(initialData.taxOfficeName || '');

      const mapped: AddressDraft[] = (initialAddresses || []).map((a) => ({
        accountAddressId: a.accountAddressId,
        accountadressOrder: a.accountadressOrder,
        accountAdres: a.accountAdres || '',
        adresspostCode: a.adresspostCode || '',
        adressNumber: a.adressNumber || '',
        adressDescription: a.adressDescription || '',
        adressEinvoice: a.adressEinvoice || '',
        adressEdispatch: a.adressEdispatch || '',
        isActive: typeof a.isActive === 'boolean' ? a.isActive : true,
        companyId,
        branchId,
        accountId: a.accountId || initialData.accountId,
        subMenuId: a.subMenuId,
        adressCountryId: a.adressCountryId || '',
        adressCityId: a.adressCityId || '',
        adressTownId: a.adressTownId || '',
      }));
      setAddressesDraft(mapped);
    } else {
      setFormData(blankAccount);
      setTaxOfficeNameInput('');
      setAddressesDraft([]);
    }

    // reset address form
    setShowAddressForm(false);
    setEditingAddressIndex(null);
    setTaxOfficeInlineError(null);
    setCurrentAddress({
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
      accountId: '',
      adressCountryId: '',
      adressCityId: '',
      adressTownId: '',
    });
  }, [open, initialData, initialAddresses, blankAccount, companyId, branchId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTaxOfficeInlineError(null);

    // Vergi dairesi: kullanıcı adı elle girsin.
    // Backend cari kartı taxOfficeId bekliyor => burada adı mevcutsa id'ye çeviriyoruz,
    // yoksa yeni tax office oluşturup id'yi cari karta set ediyoruz.
    const rawName = taxOfficeNameInput.trim();
    let nextFormData: AccountRequestDto = {
      ...formData,
      // keep addresses in payload so AccountManagementPage can sync them,
      // but AccountService calls should strip it out (done in page)
      addresses: addressesDraft,
    };

    try {
      if (rawName) {
        const existing = (taxOffices || []).find(
          (t) => (t.taxOfficeName || '').trim().toLowerCase() === rawName.toLowerCase()
        );

        if (existing?.taxOfficeId) {
          nextFormData.taxOfficeId = existing.taxOfficeId;
        } else {
          const codeSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
          const req: TaxOfficeRequestDto = {
            taxOfficeCode: `TO-${codeSuffix}`,
            taxOfficeName: rawName,
            isActive: true,
            companyId,
            branchId,
          };
          const created = await TaxOfficeService.createTaxOffice(req);
          nextFormData.taxOfficeId = created.taxOfficeId;
        }
      } else {
        nextFormData.taxOfficeId = '';
      }

      onSubmit(nextFormData);
    } catch (err) {
      console.error('Vergi dairesi oluşturma/seçme hatası:', err);
      setTaxOfficeInlineError('Vergi dairesi kaydedilemedi. Lütfen tekrar deneyin.');
    }
  };

  const handleAddOrUpdateAddress = () => {
    const list = [...(addressesDraft || [])];
    const next = { ...currentAddress };

    if (editingAddressIndex !== null) {
      list[editingAddressIndex] = next;
    } else {
      list.push(next);
    }

    setAddressesDraft(list);

    // reset current address
    setEditingAddressIndex(null);
    setShowAddressForm(false);
    setCurrentAddress({
      accountadressOrder: (list.length || 0) + 1,
      accountAdres: '',
      adresspostCode: '',
      adressNumber: '',
      adressDescription: '',
      adressEinvoice: '',
      adressEdispatch: '',
      isActive: true,
      companyId,
      branchId,
      accountId: '',
      adressCountryId: '',
      adressCityId: '',
      adressTownId: '',
    });
  };

  const handleDeleteAddress = (idx: number) => {
    const list = (addressesDraft || []).filter((_, i) => i !== idx);
    setAddressesDraft(list);
  };

  const handleEditAddress = (idx: number) => {
    const addr = (addressesDraft || [])[idx];
    if (!addr) return;
    setEditingAddressIndex(idx);
    setShowAddressForm(true);
    setCurrentAddress(addr);
    if (addr.adressCountryId) onCountryChange(addr.adressCountryId);
    if (addr.adressCityId) onCityChange(addr.adressCityId);
  };

  if (!open) return null;

  const filteredCities = (cities || []).filter(c => !currentAddress.adressCountryId || c.countryId === currentAddress.adressCountryId);
  const filteredTowns = (towns || []).filter(t => !currentAddress.adressCityId || t.cityId === currentAddress.adressCityId);

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000]"
        onClick={(e) => {
          // Only close when clicking the backdrop itself (not bubbling)
          if (e.target === e.currentTarget) onClose();
        }}
        aria-label="Kapat"
      />

      <div
        className="fixed right-0 top-0 h-full w-full max-w-4xl bg-white shadow-2xl z-[100001]"
        onClick={(e) => e.stopPropagation()}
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
                  {initialData ? 'Cari Kartı Düzenle' : 'Yeni Cari Kartı Ekle'}
                </h3>
                <p className="text-sm text-gray-500">Cari kartı ve adres bilgilerini girin</p>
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Cari */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
                <User className="w-4 h-4 mr-2" />
                Cari Bilgileri
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Cari Kodu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.accountCode}
                      onChange={(e) => setFormData(prev => ({ ...prev, accountCode: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                      placeholder="CARI001"
                    />
                  </div>
                  {errors['accountCode'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['accountCode']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Cari Adı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.accountName}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountName: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                  />
                  {errors['accountName'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['accountName']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Cari Soyadı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.accountSurname}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountSurname: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                  />
                  {errors['accountSurname'] && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors['accountSurname']}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Vergi No</label>
                  <input
                    type="text"
                    value={formData.taxofficeNumber || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, taxofficeNumber: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Ana Grup</label>
                  <select
                    value={formData.mainGroupId || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, mainGroupId: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                  >
                    <option value="">Seçiniz...</option>
                    {mainGroups.map(g => (
                      <option key={g.mainGroupId} value={g.mainGroupId}>
                        {g.mainGroupName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Vergi Dairesi</label>
                  <input
                    type="text"
                    value={taxOfficeNameInput}
                    onChange={(e) => {
                      setTaxOfficeNameInput(e.target.value);
                      // kullanıcı elle giriyorsa, id'yi submit sırasında belirleyeceğiz
                      setFormData((prev) => ({ ...prev, taxOfficeId: '' }));
                    }}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                    placeholder="Örn: Kadıköy Vergi Dairesi"
                  />
                  {taxOfficeInlineError && (
                    <div className="flex items-center text-xs text-red-600 mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {taxOfficeInlineError}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">Durum</label>
                  <select
                    value={formData.isActive ? 'true' : 'false'}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.value === 'true' }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Addresses */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                  <MapPin className="w-4 h-4 mr-2" />
                  Adresler ({addressesDraft?.length || 0})
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddressIndex(null);
                    setShowAddressForm(s => !s);
                  }}
                  className="inline-flex items-center px-3 py-1.5 bg-slate-600 text-white rounded-lg text-xs hover:bg-slate-700"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Adres Ekle
                </button>
              </div>

              {(addressesDraft || []).length > 0 && (
                <div className="space-y-2 mb-4">
                  {(addressesDraft || []).map((a, idx) => (
                    <div
                      key={a.accountAddressId || `${a.accountadressOrder}-${idx}`}
                      className="bg-white p-3 rounded-lg border border-gray-200 flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          Adres #{a.accountadressOrder} - {a.adressDescription || 'Açıklama yok'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{a.accountAdres || 'Detaylı adres girilmemiş'}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEditAddress(idx)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(idx)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showAddressForm && (
                <div className="bg-white p-4 rounded-lg border border-gray-300 space-y-4">
                  <h5 className="text-sm font-semibold text-gray-900">
                    {editingAddressIndex !== null ? 'Adres Düzenle' : 'Yeni Adres'}
                  </h5>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Sıra No</label>
                      <input
                        type="number"
                        value={currentAddress.accountadressOrder}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, accountadressOrder: Number(e.target.value) }))}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Adres Açıklaması</label>
                      <input
                        type="text"
                        value={currentAddress.adressDescription || ''}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, adressDescription: e.target.value }))}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                        placeholder="Ev, İş, vs."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Detaylı Adres</label>
                    <textarea
                      value={currentAddress.accountAdres || ''}
                      onChange={(e) => setCurrentAddress(p => ({ ...p, accountAdres: e.target.value }))}
                      className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Ülke</label>
                      <select
                        value={currentAddress.adressCountryId || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCurrentAddress(p => ({ ...p, adressCountryId: val, adressCityId: '', adressTownId: '' }));
                          if (val) onCountryChange(val);
                        }}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      >
                        <option value="">Seçiniz...</option>
                        {countries.map(c => (
                          <option key={c.countryId} value={c.countryId}>
                            {c.countryName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Şehir</label>
                      <select
                        value={currentAddress.adressCityId || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCurrentAddress(p => ({ ...p, adressCityId: val, adressTownId: '' }));
                          if (val) onCityChange(val);
                        }}
                        disabled={!currentAddress.adressCountryId}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs disabled:bg-gray-50"
                      >
                        <option value="">Seçiniz...</option>
                        {filteredCities.map(c => (
                          <option key={c.cityId} value={c.cityId}>
                            {c.cityName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">İlçe</label>
                      <select
                        value={currentAddress.adressTownId || ''}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, adressTownId: e.target.value }))}
                        disabled={!currentAddress.adressCityId}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs disabled:bg-gray-50"
                      >
                        <option value="">Seçiniz...</option>
                        {filteredTowns.map(t => (
                          <option key={t.townId} value={t.townId}>
                            {t.townName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Posta Kodu</label>
                      <input
                        type="text"
                        value={currentAddress.adresspostCode || ''}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, adresspostCode: e.target.value }))}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Adres Numarası</label>
                      <input
                        type="text"
                        value={currentAddress.adressNumber || ''}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, adressNumber: e.target.value }))}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">E-Fatura</label>
                      <input
                        type="text"
                        value={currentAddress.adressEinvoice || ''}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, adressEinvoice: e.target.value }))}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">E-İrsaliye</label>
                      <input
                        type="text"
                        value={currentAddress.adressEdispatch || ''}
                        onChange={(e) => setCurrentAddress(p => ({ ...p, adressEdispatch: e.target.value }))}
                        className="w-full border rounded-lg px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddressForm(false);
                        setEditingAddressIndex(null);
                      }}
                      className="px-3 py-1.5 border rounded-lg text-xs text-gray-700 hover:bg-gray-50"
                    >
                      İptal
                    </button>
                    <button
                      type="button"
                      onClick={handleAddOrUpdateAddress}
                      className="px-3 py-1.5 bg-slate-600 text-white rounded-lg text-xs hover:bg-slate-700"
                    >
                      {editingAddressIndex !== null ? 'Güncelle' : 'Ekle'}
                    </button>
                  </div>
                </div>
              )}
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

export default AccountNewModal;

