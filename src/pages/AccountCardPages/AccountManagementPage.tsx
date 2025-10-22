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
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const AccountManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [mainGroups, setMainGroups] = useState<AccountMainGroupResponseDto[]>([]);
  const [taxOffices, setTaxOffices] = useState<TaxOfficeResponseDto[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<AccountResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMainGroupId, setSelectedMainGroupId] = useState('');
  const [selectedTaxOfficeId, setSelectedTaxOfficeId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // 'ACTIVE' or 'INACTIVE'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountResponseDto | null>(null);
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
    try {
      const data = await AccountMainGroupService.getAllAccountMainGroupsByCompany(companyId);
      setMainGroups(data);
    } catch (error) {
      console.error('Error fetching main groups:', error);
      showNotification('error', 'Ana gruplar yüklenirken bir hata oluştu.');
    }
  }, [companyId]);

  const fetchTaxOffices = useCallback(async () => {
    try {
      const data = await TaxOfficeService.getAllTaxOfficesByCompanyId(companyId);
      setTaxOffices(data);
    } catch (error) {
      console.error('Error fetching tax offices:', error);
      showNotification('error', 'Vergi daireleri yüklenirken bir hata oluştu.');
    }
  }, [companyId]);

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
  }, [fetchAccounts, fetchMainGroups, fetchTaxOffices]);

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
      // Add companyId and branchId from token to the request
      const dataToSubmit: AccountRequestDto = {
        ...modalFormData,
        companyId: companyId,
        branchId: branchId,
      };

      if (editingAccount) {
        const updatedAccount = await AccountService.updateAccount(editingAccount.accountId, dataToSubmit);
        setAccounts(prev => prev.map(a =>
          a.accountId === updatedAccount.accountId ? updatedAccount : a
        ));
        showNotification('success', 'Cari kartı güncellendi');
      } else {
        const newAccount = await AccountService.createAccount(dataToSubmit);
        setAccounts(prev => [newAccount, ...prev]);
        showNotification('success', 'Yeni cari kartı eklendi');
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
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Cari Kartlar Yönetim Sistemi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Cari hesap bilgilerini merkezi olarak yönetin ve takip edin</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={fetchAccounts}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'}`}
                >
                  Kart Görünümü
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'table' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'}`}
                >
                  Tablo Görünümü
                </button>
              </div>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV İndir
              </button>
              <button
                onClick={() => {
                  setEditingAccount(null);
                  setIsModalOpen(true);
                  setFormErrors({});
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Cari Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <User className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Toplam Cari</p>
                <p className="text-lg font-semibold text-gray-900">{accounts.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Aktif Cariler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {accounts.filter(a => a.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-blue-100 rounded-lg">
                <Building2 className="w-4 h-4 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Farklı Ana Grup</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(accounts.map(a => a.mainGroupId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-purple-100 rounded-lg">
                <Hash className="w-4 h-4 text-purple-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Farklı Vergi Dairesi</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(accounts.map(a => a.taxOfficeId)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Cari adı, kodu veya vergi no ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
            <select
              value={selectedMainGroupId}
              onChange={(e) => setSelectedMainGroupId(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Ana Gruplar</option>
              {mainGroups.map(group => (
                <option key={group.mainGroupId} value={group.mainGroupId}>{group.mainGroupName}</option>
              ))}
            </select>
            <select
              value={selectedTaxOfficeId}
              onChange={(e) => setSelectedTaxOfficeId(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Vergi Daireleri</option>
              {taxOffices.map(office => (
                <option key={office.taxOfficeId} value={office.taxOfficeId}>{office.taxOfficeName}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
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
              {filteredAccounts.length} cari kart bulundu
              {searchTerm && ` (${searchTerm} için arama sonucu)`}
            </span>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600">Cari kartlar yükleniyor...</p>
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Cari kart bulunamadı</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedMainGroupId || selectedTaxOfficeId || selectedStatus
                ? 'Arama kriterlerinize uygun cari kart bulunamadı.'
                : 'Henüz cari kart eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Cariyi Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
                {filteredAccounts.map((account) => (
                  <div key={account.accountId} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                        <div className="p-1.5 bg-gray-100 rounded-lg mr-2">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(account.isActive)}`}>
                          {account.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEdit(account)}
                          disabled={isLoading}
                          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(account.accountId)}
                          disabled={isLoading}
                          className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs text-gray-500 font-mono mb-1">#{account.accountCode}</p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">{account.accountName} {account.accountSurname}</h3>
                      {account.taxofficeNumber && (
                        <p className="text-xs text-gray-600">Vergi No: {account.taxofficeNumber}</p>
                      )}
                      {account.taxOfficeName && (
                        <p className="text-xs text-gray-600">Vergi Dairesi: {account.taxOfficeName}</p>
                      )}
                    </div>

                    <div className="space-y-1.5 mb-3">
                      {account.mainGroupName && (
                        <div className="flex items-center text-xs text-gray-600">
                          <Users className="w-3 h-3 mr-1" />
                          <span>Ana Grup: {account.mainGroupName}</span>
                        </div>
                      )}
                      <div className="flex items-center text-xs text-gray-600">
                        <Building2 className="w-3 h-3 mr-1" />
                        <span>Şirket: {account.companyName} ({account.companyId})</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-600">
                        <Building2 className="w-3 h-3 mr-1" />
                        <span>Şube: {account.branchName} ({account.branchId})</span>
                      </div>
                    </div>

                    <div className="border-t pt-3 flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Oluşturulma: {new Date(account.creationDate).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-4">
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
                                Şirket: {account.companyName} ({account.companyId})
                              </div>
                              <div className="text-xs text-gray-500">
                                Şube: {account.branchName} ({account.branchId})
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
          loading={isLoading}
          errors={formErrors}
          mainGroups={mainGroups}
          taxOffices={taxOffices}
        />
      </div>
    </div>
  );
};

export default AccountManagementPage;