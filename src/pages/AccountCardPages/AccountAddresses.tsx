import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, MapPin, Building2, Hash, Download,
  AlertCircle, CheckCircle, User, Mail
} from 'lucide-react';

import AccountAddressNewModal from '../../modals/account/AccountAddressNewModal';
import { AccountAddressResponseDto, AccountAddressRequestDto } from '../../types/accountAddress';
import { AccountResponseDto } from '../../types/account';
import { AdressCountryResponseDto } from '../../types/adressCountry';
import { AdressCityResponseDto } from '../../types/adressCity';
import { AdressTownResponseDto } from '../../types/adressTown';

import { AccountAddressService } from '../../services/accountAddressService';
import { AccountService } from '../../services/accountService';
import { AdressCountryService } from '../../services/adressCountryService';
import { AdressCityService } from '../../services/adressCityService';
import { AdressTownService } from '../../services/adressTownService';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const AccountAddressesManagement: React.FC = () => {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<AccountAddressResponseDto[]>([]);
  const [filteredAddresses, setFilteredAddresses] = useState<AccountAddressResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [countries, setCountries] = useState<AdressCountryResponseDto[]>([]);
  const [cities, setCities] = useState<AdressCityResponseDto[]>([]);
  const [towns, setTowns] = useState<AdressTownResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedCountryId, setSelectedCountryId] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('');
  const [selectedTownId, setSelectedTownId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // 'ACTIVE' or 'INACTIVE'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AccountAddressResponseDto | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      showNotification('error', 'Cari hesaplar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId]);

  const fetchCountries = useCallback(async () => {
    try {
      const data = await AdressCountryService.getAllAdressCountries();
      setCountries(data);
    } catch (error) {
      console.error('Error fetching countries:', error);
      showNotification('error', 'Ülkeler yüklenirken bir hata oluştu.');
    }
  }, []);

  const fetchCities = useCallback(async (countryId: string) => {
    if (!countryId) {
      setCities([]);
      return;
    }
    try {
      const data = await AdressCityService.getAllAdressCitiesByCountry(countryId);
      setCities(data);
    } catch (error) {
      console.error(`Error fetching cities for country ${countryId}:`, error);
      showNotification('error', 'Şehirler yüklenirken bir hata oluştu.');
    }
  }, []);

  const fetchTowns = useCallback(async (cityId: string) => {
    if (!cityId) {
      setTowns([]);
      return;
    }
    try {
      const data = await AdressTownService.getAllAdressTownsByCity(cityId);
      setTowns(data);
    } catch (error) {
      console.error(`Error fetching towns for city ${cityId}:`, error);
      showNotification('error', 'İlçeler yüklenirken bir hata oluştu.');
    }
  }, []);

  const fetchAddresses = useCallback(async () => {
    setIsLoading(true);
    try {
      // Varsayılan: şirkete + şubeye ait tüm adresleri getir.
      // Cari seçilirse sadece o carinin adreslerini getir.
      if (!companyId || !branchId) return;

      const data = selectedAccountId
        ? await AccountAddressService.getAccountAddressesByAccountId(selectedAccountId)
        : await AccountAddressService.getAccountAddressesByCompanyIdAndBranchId(companyId, branchId);
      setAddresses(data);
    } catch (error) {
      console.error('Error fetching account addresses:', error);
      showNotification('error', 'Adresler yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedAccountId, companyId, branchId]);

  useEffect(() => {
    fetchAccounts();
    fetchCountries();
  }, [fetchAccounts, fetchCountries]);

  useEffect(() => {
    fetchCities(selectedCountryId);
    // Şehir seçimi değiştiğinde ilçe seçimini sıfırla
    setSelectedTownId('');
  }, [fetchCities, selectedCountryId]);

  useEffect(() => {
    fetchTowns(selectedCityId);
  }, [fetchTowns, selectedCityId]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  useEffect(() => {
    const filtered = addresses.filter(addr => {
      const matchesSearch = !searchTerm ||
        addr.accountAdres?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        addr.adressCityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        addr.adressTownName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        addr.accountName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        addr.accountSurname?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesAccount = !selectedAccountId || addr.accountId === selectedAccountId;
      const matchesCountry = !selectedCountryId || addr.adressCountryId === selectedCountryId;
      const matchesCity = !selectedCityId || addr.adressCityId === selectedCityId;
      const matchesTown = !selectedTownId || addr.adressTownId === selectedTownId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && addr.isActive) ||
        (selectedStatus === 'INACTIVE' && !addr.isActive);

      return matchesSearch && matchesAccount && matchesCountry && matchesCity && matchesTown && matchesStatus;
    });
    setFilteredAddresses(filtered);
  }, [searchTerm, selectedAccountId, selectedCountryId, selectedCityId, selectedTownId, selectedStatus, addresses]);

  const validateForm = (data: AccountAddressRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.accountadressOrder) errors.accountadressOrder = 'Adres Sırası gereklidir.';
    if (!data.accountId) errors.accountId = 'Cari Hesap gereklidir.';
    if (!data.adressCountryId) errors.adressCountryId = 'Ülke gereklidir.';
    if (!data.adressCityId) errors.adressCityId = 'Şehir gereklidir.';
    if (!data.adressTownId) errors.adressTownId = 'İlçe gereklidir.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: AccountAddressRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      if (editingAddress) {
        const updatedAddress = await AccountAddressService.updateAccountAddress(editingAddress.accountAddressId, modalFormData);
        setAddresses(prev => prev.map(a =>
          a.accountAddressId === updatedAddress.accountAddressId ? updatedAddress : a
        ));
        showNotification('success', 'Adres güncellendi');
      } else {
        const newAddress = await AccountAddressService.createAccountAddress(modalFormData);
        setAddresses(prev => [newAddress, ...prev]);
        showNotification('success', 'Yeni adres eklendi');
      }

      resetForm();
      fetchAddresses();
    } catch (error) {
      console.error('API call error:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (address: AccountAddressResponseDto) => {
    setEditingAddress(address);
    setIsModalOpen(true);
    setFormErrors({});
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu adresi silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await AccountAddressService.deleteAccountAddress(id);
        setAddresses(prev => prev.filter(a => a.accountAddressId !== id));
        showNotification('success', 'Adres silindi');
      } catch (error) {
        console.error('API call error:', error);
        showNotification('error', 'Bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEditingAddress(null);
    setIsModalOpen(false);
    setFormErrors({});
    // Reset selected country, city, town filters when modal closes
    setSelectedCountryId('');
    setSelectedCityId('');
    setSelectedTownId('');
  };

  const exportData = () => {
    const csv = [
      ['Sıra', 'Cari Hesap', 'Ülke', 'Şehir', 'İlçe', 'Adres', 'Posta Kodu', 'Adres Numarası', 'E-Fatura', 'E-İrsaliye', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredAddresses.map(a => [
        a.accountadressOrder,
        `${a.accountName} ${a.accountSurname}`,
        a.adressCountryName,
        a.adressCityName,
        a.adressTownName,
        a.accountAdres || '',
        a.adresspostCode || '',
        a.adressNumber || '',
        a.adressEinvoice || '',
        a.adressEdispatch || '',
        a.isActive ? 'Aktif' : 'Pasif',
        new Date(a.creationDate).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hesap_adresleri_listesi.csv';
    a.click();
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 mr-2" />
              )}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Hesap Adresleri Yönetimi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Cari hesap adreslerini yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Kart Görünümü
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Tablo Görünümü
                </button>
              </div>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV İndir
              </button>
              <button
                onClick={() => {
                  setEditingAddress(null);
                  setIsModalOpen(true);
                  setFormErrors({});
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Adres Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <MapPin className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam Adres</p>
                <p className="text-lg font-semibold text-gray-900">{addresses.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif Adresler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {addresses.filter(a => a.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-blue-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Farklı Şehirler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(addresses.map(a => a.adressCityId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-purple-100 rounded mr-3">
                <User className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Farklı Hesaplar</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(addresses.map(a => a.accountId)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Adres, şehir veya cari ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Cari Hesaplar</option>
              {accounts.map(account => (
                <option key={account.accountId} value={account.accountId}>{account.accountName} {account.accountSurname}</option>
              ))}
            </select>
            <select
              value={selectedCountryId}
              onChange={(e) => setSelectedCountryId(e.target.value)}
              className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Ülkeler</option>
              {countries.map(country => (
                <option key={country.countryId} value={country.countryId}>{country.countryName}</option>
              ))}
            </select>
            <select
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
              className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              disabled={!selectedCountryId}
            >
              <option value="">Tüm Şehirler</option>
              {cities.filter(city => city.countryId === selectedCountryId).map(city => (
                <option key={city.cityId} value={city.cityId}>{city.cityName}</option>
              ))}
            </select>
            <select
              value={selectedTownId}
              onChange={(e) => setSelectedTownId(e.target.value)}
              className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              disabled={!selectedCityId}
            >
              <option value="">Tüm İlçeler</option>
              {towns.filter(town => town.cityId === selectedCityId).map(town => (
                <option key={town.townId} value={town.townId}>{town.townName}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="bg-white rounded border p-3 mb-4">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>
              {filteredAddresses.length} adres bulundu
              {searchTerm && ` (${searchTerm} için arama sonucu)`}
            </span>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="bg-white rounded border p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-sm text-gray-600">Adresler yükleniyor...</p>
          </div>
        ) : filteredAddresses.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Adres bulunamadı</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedAccountId || selectedCountryId || selectedCityId || selectedTownId || selectedStatus
                ? 'Arama kriterlerinize uygun adres bulunamadı.'
                : 'Henüz adres eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Adresi Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
                {filteredAddresses.map((address) => (
                  <div
                    key={address.accountAddressId}
                    className="bg-white rounded border hover:shadow-sm transition-shadow p-3"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                        <div className="p-1 bg-slate-100 rounded border border-slate-200">
                          <MapPin className="w-4 h-4 text-gray-600" />
                        </div>
                        <div className="flex items-center space-x-2 ml-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(address.isActive)}`}>
                            {address.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">
                            Sıra: {address.accountadressOrder}
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEdit(address)}
                          disabled={isLoading}
                          className="p-1 text-gray-400 hover:text-slate-700 hover:bg-gray-50 rounded transition-colors"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(address.accountAddressId)}
                          disabled={isLoading}
                          className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs text-gray-500 font-mono mb-1">Cari: {address.accountName} {address.accountSurname} (#{address.accountId})</p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">
                        {address.accountAdres}
                      </h3>
                      <p className="text-xs text-gray-600">
                        {address.adressTownName}, {address.adressCityName}, {address.adressCountryName} {address.adresspostCode}
                      </p>
                    </div>

                    <div className="space-y-1.5 mb-3">
                      {address.adressNumber && (
                        <div className="flex items-center text-xs text-gray-600">
                          <Hash className="w-3 h-3 mr-1" />
                          <span>No: {address.adressNumber}</span>
                        </div>
                      )}
                      {address.adressEinvoice && (
                        <div className="flex items-center text-xs text-gray-600">
                          <Mail className="w-3 h-3 mr-1" />
                          <span className="truncate">E-Fatura: {address.adressEinvoice}</span>
                        </div>
                      )}
                      {address.adressEdispatch && (
                        <div className="flex items-center text-xs text-gray-600">
                          <Mail className="w-3 h-3 mr-1" />
                          <span className="truncate">E-İrsaliye: {address.adressEdispatch}</span>
                        </div>
                      )}
                    </div>

                    <div className="border-t pt-3 flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Oluşturulma: {new Date(address.creationDate).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
              <div className="bg-white rounded border overflow-hidden mb-4">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Adres Bilgisi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Cari & Sıra
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Konum
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          E-Belge
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Durum & Tarih
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          İşlemler
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAddresses.map((address) => (
                        <tr key={address.accountAddressId} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center mr-3">
                                <MapPin className="w-4 h-4 text-slate-600" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {address.accountAdres}
                                </div>
                                <div className="text-xs text-gray-500">
                                  No: {address.adressNumber || '-'}, Posta Kodu: {address.adresspostCode || '-'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div>{address.accountName} {address.accountSurname}</div>
                              <div className="text-xs text-gray-500">Sıra: {address.accountadressOrder}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div>{address.adressTownName} / {address.adressCityName}</div>
                              <div className="text-xs text-gray-500">{address.adressCountryName}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">
                              {address.adressEinvoice && (
                                <div className="flex items-center mb-1">
                                  <Mail className="w-3 h-3 mr-1 text-gray-400" />
                                  <span className="truncate max-w-xs">E-Fatura: {address.adressEinvoice}</span>
                                </div>
                              )}
                              {address.adressEdispatch && (
                                <div className="flex items-center">
                                  <Mail className="w-3 h-3 mr-1 text-gray-400" />
                                  <span className="truncate max-w-xs">E-İrsaliye: {address.adressEdispatch}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="space-y-1">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(address.isActive)}`}>
                                {address.isActive ? 'Aktif' : 'Pasif'}
                              </span>
                              <div className="text-xs text-gray-500 mt-1">
                                {new Date(address.creationDate).toLocaleDateString('tr-TR')}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex space-x-2 justify-end">
                              <button
                                onClick={() => handleEdit(address)}
                                disabled={isLoading}
                                className="p-1 text-gray-400 hover:text-blue-600 rounded-md transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(address.accountAddressId)}
                                disabled={isLoading}
                                className="p-1 text-gray-400 hover:text-red-600 rounded-md transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Modal */}
        <AccountAddressNewModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingAddress}
          loading={isLoading}
          errors={formErrors}
          accounts={accounts}
          countries={countries}
          cities={cities}
          towns={towns}
          onCountryChange={fetchCities}
          onCityChange={fetchTowns}
          defaultAccountId={selectedAccountId}
        />
      </div>
    </div>
  );
};

export default AccountAddressesManagement;