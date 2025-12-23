import { useState, useEffect, useCallback } from 'react';
import {
  Search, Plus, Edit, Trash2,  Download, AlertCircle,
  CheckCircle, User,  Building2, Hash, RefreshCw, Users
} from 'lucide-react';
import AccountNewModal from '../../modals/account/AccountNewModal';
import {
  AccountResponseDto,
  AccountRequestDto
} from '../../types/account';
import {
  AccountMainGroupResponseDto
} from '../../types/accountMainGroup';
import { TaxOfficeResponseDto } from '../../types/taxOffice';
import { TaxOfficeService } from '../../services/taxOfficeService';
import {
  AccountMainGroupService
} from '../../services/accountMainGroupService';
import { AccountService } from '../../services/accountService';
import { useAuth } from '../../context';
import type { AdressCountryResponseDto } from '../../types/adressCountry';
import type { AdressCityResponseDto } from '../../types/adressCity';
import type { AdressTownResponseDto } from '../../types/adressTown';
import { AdressCountryService } from '../../services/adressCountryService';
import { AdressCityService } from '../../services/adressCityService';
import { AdressTownService } from '../../services/adressTownService';
import { AccountAddressService } from '../../services/accountAddressService';
import type { AccountAddressResponseDto } from '../../types/accountAddress';

interface FormErrors {
  [key: string]: string;
}

const AccountManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [mainGroups, setMainGroups] = useState<AccountMainGroupResponseDto[]>([]);
  const [taxOffices, setTaxOffices] = useState<TaxOfficeResponseDto[]>([]);
  const [countries, setCountries] = useState<AdressCountryResponseDto[]>([]);
  const [cities, setCities] = useState<AdressCityResponseDto[]>([]);
  const [towns, setTowns] = useState<AdressTownResponseDto[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<AccountResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMainGroupId, setSelectedMainGroupId] = useState('');
  const [selectedTaxOfficeId, setSelectedTaxOfficeId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // 'ACTIVE' or 'INACTIVE'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountResponseDto | null>(null);
  const [editingAccountAddresses, setEditingAccountAddresses] = useState<AccountAddressResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || "";
  const branchId = user?.branchId || "";

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchMainGroups = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await AccountMainGroupService.getAllAccountMainGroupsByCompany(companyId);
      setMainGroups(data);
    } catch (error) {
      console.error('Error fetching main groups:', error);
      showNotification('error', 'Ana gruplar yüklenirken bir hata oluştu.');
    }
  }, [companyId]);

  const fetchTaxOffices = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await TaxOfficeService.getAllTaxOfficesByCompanyId(companyId);
      setTaxOffices(data);
    } catch (error) {
      console.error('Error fetching tax offices:', error);
      showNotification('error', 'Vergi daireleri yüklenirken bir hata oluştu.');
    }
  }, [companyId]);

  const fetchCountries = useCallback(async () => {
    try {
      const data = await AdressCountryService.getAllAdressCountries();
      setCountries(data);
    } catch (error) {
      console.error('Error fetching countries:', error);
      showNotification('error', 'Ülkeler yüklenirken bir hata oluştu.');
    }
  }, []);

  const fetchCities = useCallback(async (countryIdParam: string) => {
    if (!countryIdParam) {
      setCities([]);
      setTowns([]);
      return;
    }
    try {
      const data = await AdressCityService.getAllAdressCitiesByCountry(countryIdParam);
      setCities(data);
      setTowns([]);
    } catch (error) {
      console.error('Error fetching cities:', error);
      showNotification('error', 'Şehirler yüklenirken bir hata oluştu.');
    }
  }, []);

  const fetchTowns = useCallback(async (cityIdParam: string) => {
    if (!cityIdParam) {
      setTowns([]);
      return;
    }
    try {
      const data = await AdressTownService.getAllAdressTownsByCity(cityIdParam);
      setTowns(data);
    } catch (error) {
      console.error('Error fetching towns:', error);
      showNotification('error', 'İlçeler yüklenirken bir hata oluştu.');
    }
  }, []);

  const fetchAccounts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      showNotification('error', 'Cari kartlar yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId]);

  useEffect(() => {
    fetchAccounts();
    fetchMainGroups();
    fetchTaxOffices();
    fetchCountries();
  }, [fetchAccounts, fetchMainGroups, fetchTaxOffices, fetchCountries]);

  useEffect(() => {
    const filtered = accounts.filter(account => {
      const matchesSearch = !searchTerm ||
        account.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.accountSurname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.accountCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.taxofficeNumber?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesMainGroup = !selectedMainGroupId || account.mainGroupId === selectedMainGroupId;
      const matchesTaxOffice = !selectedTaxOfficeId || account.taxOfficeId === selectedTaxOfficeId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && account.isActive) ||
        (selectedStatus === 'INACTIVE' && !account.isActive);

      return matchesSearch && matchesMainGroup && matchesTaxOffice && matchesStatus;
    });
    setFilteredAccounts(filtered);
  }, [searchTerm, selectedMainGroupId, selectedTaxOfficeId, selectedStatus, accounts]);

  const validateForm = (data: AccountRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.accountCode) errors.accountCode = 'Cari Kodu gereklidir.';
    if (!data.accountName) errors.accountName = 'Cari Adı gereklidir.';
    if (!data.accountSurname) errors.accountSurname = 'Cari Soyadı gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: AccountRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      // Backend account endpoint should not receive addresses; we sync them via AccountAddressService.
      const { addresses = [], ...accountOnly } = modalFormData;

      // Add companyId and branchId from token to the request
      const dataToSubmit: AccountRequestDto = {
        ...accountOnly,
        companyId,
        branchId,
      };

      if (editingAccount) {
        const updatedAccount = await AccountService.updateAccount(editingAccount.accountId, dataToSubmit);
        setAccounts(prev => prev.map(a =>
          a.accountId === updatedAccount.accountId ? updatedAccount : a
        ));

        // Adresleri senkronla (update/create/delete)
        const prevIds = new Set((editingAccountAddresses || []).map(a => a.accountAddressId));
        const nextIds = new Set((addresses || []).filter((a: any) => a?.accountAddressId).map((a: any) => a.accountAddressId));
        const toDelete = [...prevIds].filter(id => !nextIds.has(id));

        await Promise.all([
          ...toDelete.map((id) => AccountAddressService.deleteAccountAddress(id)),
          ...(addresses || []).map((addr: any, idx) => {
            const payload = {
              ...addr,
              companyId,
              branchId,
              accountId: editingAccount.accountId,
              accountadressOrder: addr.accountadressOrder || idx + 1,
              isActive: typeof addr.isActive === 'boolean' ? addr.isActive : true,
            };

            // remove frontend-only field before sending
            delete (payload as any).accountAddressId;

            if (addr?.accountAddressId) {
              return AccountAddressService.updateAccountAddress(addr.accountAddressId, payload);
            }
            return AccountAddressService.createAccountAddress(payload);
          }),
        ]);

        showNotification('success', 'Cari kartı güncellendi');
      } else {
        const newAccount = await AccountService.createAccount(dataToSubmit);
        setAccounts(prev => [newAccount, ...prev]);
        // Eğer modal içinde adresler girildiyse, cari oluşturulduktan sonra adresleri ayrı endpoint ile oluştur
        if (addresses.length > 0) {
          await Promise.all(
            addresses.map((addr: any, idx) => {
              const payload = {
                ...addr,
                companyId,
                branchId,
                accountId: newAccount.accountId,
                accountadressOrder: addr.accountadressOrder || idx + 1,
                isActive: typeof addr.isActive === 'boolean' ? addr.isActive : true,
              };
              delete (payload as any).accountAddressId;
              return AccountAddressService.createAccountAddress(payload);
            })
          );
          showNotification('success', `Yeni cari kartı eklendi (${addresses.length} adres ile).`);
        } else {
          showNotification('success', 'Yeni cari kartı eklendi');
        }
      }

      resetForm();
      fetchAccounts();
    } catch (error) {
      console.error('API call error:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (account: AccountResponseDto) => {
    setEditingAccount(account);
    setIsModalOpen(true);
    setFormErrors({});
    setEditingAccountAddresses([]);

    // Adresleri background'da getir (modal açılır, adresler geldiğinde listelenir)
    (async () => {
      try {
        const data = await AccountAddressService.getAccountAddressesByAccountIdOrdered(account.accountId);
        setEditingAccountAddresses(data);
      } catch (error) {
        console.error('Error fetching account addresses for edit:', error);
        showNotification('error', 'Cari adresleri yüklenirken bir hata oluştu.');
      }
    })();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu cari kartını silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await AccountService.deleteAccount(id);
        setAccounts(prev => prev.filter(a => a.accountId !== id));
        showNotification('success', 'Cari kartı silindi');
      } catch (error) {
        console.error('API call error:', error);
        showNotification('error', 'Bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEditingAccount(null);
    setIsModalOpen(false);
    setFormErrors({});
    setEditingAccountAddresses([]);
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  const exportData = () => {
    const csvContent = [
      ['Cari Kodu', 'Cari Adı', 'Cari Soyadı', 'Vergi No', 'Vergi Dairesi', 'Ana Grup', 'Durum', 'Şirket Adı', 'Şube Adı', 'Oluşturulma Tarihi'],
      ...filteredAccounts.map(a => [
        a.accountCode,
        a.accountName,
        a.accountSurname,
        a.taxofficeNumber || '',
        a.taxOfficeName || '',
        a.mainGroupName || '',
        a.isActive ? 'Aktif' : 'Pasif',
        a.companyName,
        a.branchName,
        new Date(a.creationDate).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cari_kartlar_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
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
              <h1 className="text-lg font-semibold text-gray-900">Cari Kartlar Yönetim Sistemi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Cari hesap bilgilerini merkezi olarak yönetin ve takip edin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Tablo
                </button>
              </div>
              <button
                type="button"
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingAccount(null);
                  setIsModalOpen(true);
                  setFormErrors({});
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Cari Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {/* Toplam Cari */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <User className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam Cari</p>
                <p className="text-lg font-semibold text-gray-900">{accounts.length}</p>
              </div>
            </div>
          </div>

          {/* Aktif Cariler */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif Cariler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {accounts.filter(a => a.isActive).length}
                </p>
              </div>
            </div>
          </div>

          {/* Pasif Cariler */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif Cariler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {accounts.filter(a => !a.isActive).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            {/* Cari Ara */}
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Cari adı, kodu veya vergi no ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>

            {/* Durum Filtresi */}
            <div>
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
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Cari kartlar yükleniyor...</p>
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Cari kart bulunamadı</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedMainGroupId || selectedTaxOfficeId || selectedStatus
                ? 'Arama kriterlerinize uygun cari kart bulunamadı.'
                : 'Henüz cari kart eklenmemiş.'}
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Cariyi Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
                {filteredAccounts.map((account) => (
                  <div
                    key={account.accountId}
                    className="bg-white rounded border hover:shadow-sm transition-shadow p-3"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                        <div className="p-1 bg-slate-100 rounded border border-slate-200">
                          <User className="w-3 h-3 text-slate-600" />
                        </div>
                        <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium border border-slate-200 text-slate-700">
                          {account.accountCode}
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEdit(account)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(account.accountId)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs text-gray-500 font-mono mb-1">
                        {account.accountCode}
                      </p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">
                        {account.accountName} {account.accountSurname}
                      </h3>
                    </div>

                    <div className="space-y-1 mb-3">
                      {/* Durum */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">Durum:</span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                            account.isActive
                              ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                              : 'bg-red-100 text-red-700 border-red-200'
                          }`}
                        >
                          {account.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </div>
                    </div>

                    {/* Oluşturulma Tarihi */}
                    <div className="text-xs text-gray-500 border-t pt-2">
                      <p>
                        {account.creationDate
                          ? new Date(account.creationDate).toLocaleDateString('tr-TR')
                          : ''}
                      </p>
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
                          Cari Bilgisi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Organizasyon
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Vergi Bilgileri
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
                      {filteredAccounts.map((account) => (
                        <tr key={account.accountId} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center mr-3">
                                <User className="w-4 h-4 text-slate-600" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {account.accountName} {account.accountSurname}
                                </div>
                                <div className="text-xs text-gray-500">
                                  #{account.accountCode}
                                </div>
                                {account.mainGroupName && (
                                  <div className="text-xs text-gray-400 truncate max-w-xs">
                                    Ana Grup: {account.mainGroupName}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="mb-1">
                                Şirket: {account.companyName}
                              </div>
                              <div className="text-xs text-gray-500">
                                Şube: {account.branchName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {account.taxofficeNumber && (
                                <div className="mb-1">
                                  Vergi No: {account.taxofficeNumber}
                                </div>
                              )}
                              {account.taxOfficeName && (
                                <div className="text-xs text-gray-500">
                                  Vergi Dairesi: {account.taxOfficeName}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="space-y-1">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(account.isActive)}`}>
                                {account.isActive ? 'Aktif' : 'Pasif'}
                              </span>
                              <div className="text-xs text-gray-500 mt-1">
                                Oluşturulma: {new Date(account.creationDate).toLocaleDateString('tr-TR')}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex space-x-2 justify-end">
                              <button
                                onClick={() => handleEdit(account)}
                                disabled={isLoading}
                                className="p-1 text-gray-400 hover:text-blue-600 rounded-md transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(account.accountId)}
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
        <AccountNewModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingAccount}
          initialAddresses={editingAccountAddresses}
          loading={isLoading}
          errors={formErrors}
          mainGroups={mainGroups}
          taxOffices={taxOffices}
          countries={countries}
          cities={cities}
          towns={towns}
          onCountryChange={fetchCities}
          onCityChange={fetchTowns}
        />
      </div>
    </div>
  );
};

export default AccountManagementPage;