import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Filter, Edit, Trash2, Building2, Hash, Download, AlertCircle, CheckCircle, Users, X, User, Calendar, Banknote
} from 'lucide-react';
import BankAccountCardModal from '../../modals/bankAccount/BankAccountCardModal';
import { BankAccountResponseDto, BankAccountRequestDto } from '../../types/bankAccount';
import { BankAccountService } from '../../services/bankAccountService';
import { BankService } from '../../services/bankService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

interface Filters {
  search: string;
  status: string;
  branchId: string;
  companyId: string;
  bankId: string;
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}

const ITEMS_PER_PAGE = 8;

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('tr-TR');
};

const NotificationComponent = ({ notification, onClose }: { notification: Notification; onClose: () => void }) => (
  <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm transition-all ${
    notification.type === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : 'bg-red-50 border-red-200 text-red-800'
  }`}>
    <div className="flex items-center">
      {notification.type === 'success' ? (
        <CheckCircle className="w-4 h-4 mr-2" />
      ) : (
        <AlertCircle className="w-4 h-4 mr-2" />
      )}
      <span>{notification.message}</span>
      <button onClick={onClose} className="ml-2 text-gray-500 hover:text-gray-700">
        <X className="w-3 h-3" />
      </button>
    </div>
  </div>
);

const BankAccountCardPage: React.FC = () => {
  const { user } = useAuth();
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponseDto[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<BankAccountResponseDto[]>([]);
  const [banks, setBanks] = useState<{ id: string; name: string; code: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<BankAccountResponseDto | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const companyId = user?.companyId || "";
  const branchId = user?.branchId || "";

  const [filters, setFilters] = useState<Filters>({
    search: '',
    status: '',
    branchId: '',
    companyId: '',
    bankId: '',
  });

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchBanks = useCallback(async () => {
    try {
      const data = await BankService.getAllBanksByCompanyAndBranch(companyId, branchId);
      console.log('Fetched banks:', data);
      const arr = Array.isArray(data) ? data : [];
      const mappedBanks = arr.map(bank => ({ id: bank.bankId, name: bank.bankName, code: bank.bankCode }));
      console.log('Mapped banks:', mappedBanks);
      setBanks(mappedBanks);
    } catch (error) {
      console.error('Error fetching banks:', error);
      showNotification('error', 'Bankalar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchBankAccounts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await BankAccountService.getAllBankAccountsByCompanyAndBranch(companyId, branchId);
      const arr = Array.isArray(data) ? data : [];
      setBankAccounts(arr);
      setFilteredAccounts(arr);
    } catch (error) {
      console.error('Error fetching bank accounts:', error);
      showNotification('error', 'Banka hesapları yüklenirken bir hata oluştu.');
      setBankAccounts([]);
      setFilteredAccounts([]);
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId, showNotification]);

  useEffect(() => {
    fetchBankAccounts();
    fetchBanks();
  }, [fetchBankAccounts, fetchBanks]);

  useEffect(() => {
    const filtered = bankAccounts.filter(account => {
      const matchesSearch = !filters.search ||
        account.bankaccountName.toLowerCase().includes(filters.search.toLowerCase()) ||
        account.bankaccountCode.toLowerCase().includes(filters.search.toLowerCase()) ||
        account.bankaccounNumber.toLowerCase().includes(filters.search.toLowerCase());

      const matchesStatus = !filters.status ||
        (filters.status === 'ACTIVE' && account.isActive) ||
        (filters.status === 'INACTIVE' && !account.isActive);
      const matchesBranch = !filters.branchId || account.branchId === filters.branchId;
      const matchesCompany = !filters.companyId || account.companyId === filters.companyId;
      const matchesBank = !filters.bankId || account.bankId === filters.bankId;

      return matchesSearch && matchesStatus && matchesBranch && matchesCompany && matchesBank;
    });

    setFilteredAccounts(filtered);
    setCurrentPage(1);
  }, [filters, bankAccounts]);

  const totalPages = Math.ceil(filteredAccounts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredAccounts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const validateForm = (formData: BankAccountRequestDto): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.bankId.trim()) errors.bankId = 'Banka seçimi gereklidir';
    if (!formData.bankaccountCode.trim()) errors.bankaccountCode = 'Hesap Kodu gereklidir';
    if (!formData.bankaccountName.trim()) errors.bankaccountName = 'Hesap Adı gereklidir';
    if (!formData.bankaccounNumber.trim()) errors.bankaccounNumber = 'Hesap Numarası gereklidir';
    if (!formData.bankaccounIban.trim()) errors.bankaccounIban = 'IBAN gereklidir';
    if (!formData.bankaccountCurrency.trim()) errors.bankaccountCurrency = 'Para Birimi gereklidir';
    if (!companyId.trim()) errors.companyId = 'Şirket ID gereklidir'; // Validate companyId at page level
    if (!branchId.trim()) errors.branchId = 'Şube ID gereklidir';   // Validate branchId at page level
    return errors;
  };

  const resetForm = () => {
    setFormErrors({});
    setEditingCard(null);
    setIsModalOpen(false);
  };

  const handleSubmit = async (formData: BankAccountRequestDto) => {
    const validationErrors = validateForm(formData);
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    try {
      const dataToSubmit: BankAccountRequestDto = {
        ...formData,
        companyId: companyId,
        branchId: branchId,
        subMenuId: formData.subMenuId || undefined,
      };

      if (editingCard) {
        await BankAccountService.updateBankAccount(editingCard.bankAccountId, dataToSubmit);
        showNotification('success', 'Banka hesabı güncellendi');
      } else {
        await BankAccountService.createBankAccount(dataToSubmit);
        showNotification('success', 'Yeni banka hesabı eklendi');
      }
      fetchBankAccounts(); // Re-fetch data to update the list
      resetForm();
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', `Bir hata oluştu: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (card: BankAccountResponseDto) => {
    setEditingCard(card);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (bankAccountId: string) => {
    if (window.confirm('Bu banka hesabını silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await BankAccountService.deleteBankAccount(bankAccountId);
        showNotification('success', 'Banka hesabı silindi');
        fetchBankAccounts(); // Re-fetch data to update the list
      } catch (error) {
        console.error('Error deleting bank account:', error);
        showNotification('error', `Silme işlemi sırasında hata oluştu: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const exportData = () => {
    const csvContent = [
      ['Banka Kodu', 'Banka Adı', 'Hesap Kodu', 'Hesap Adı', 'Hesap Numarası', 'IBAN', 'SWIFT', 'Müşteri Numarası', 'Para Birimi', 'Aktif', 'Şirket Adı', 'Şube Adı', 'Oluşturan', 'Oluşturma Tarihi'],
      ...filteredAccounts.map(a => [
        a.bankCode,
        a.bankName,
        a.bankaccountCode,
        a.bankaccountName,
        a.bankaccounNumber,
        a.bankaccounIban,
        a.bankaccounSwift,
        a.bankaccountcustomerNumber,
        a.bankaccountCurrency,
        a.isActive ? 'Aktif' : 'Pasif',
        a.companyName,
        a.branchName,
        a.createdUserCode,
        formatDate(a.creationDate)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `banka_hesap_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <NotificationComponent notification={notification} onClose={() => setNotification(null)} />
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Banka Hesap Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Banka hesap kartlarını yönetin ve düzenleyin</p>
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
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Banka Hesap
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Banknote className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{bankAccounts.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {bankAccounts.filter(a => a.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {bankAccounts.filter(a => !a.isActive).length}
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
                <p className="text-xs text-gray-600">Şirket</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(bankAccounts.map(a => a.companyId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-purple-100 rounded mr-3">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şube</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(bankAccounts.map(a => a.branchId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Banknote className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Banka</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(bankAccounts.map(a => a.bankId)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Banka hesabı ara..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={filters.branchId}
              onChange={(e) => setFilters(prev => ({ ...prev, branchId: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şubeler</option>
              {/* TODO: Fetch branches dynamically */}
              {Array.from(new Set(bankAccounts.map(a => a.branchId))).map(id => (
                <option key={id} value={id}>Şube {id}</option>
              ))}
            </select>
            <select
              value={filters.companyId}
              onChange={(e) => setFilters(prev => ({ ...prev, companyId: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şirketler</option>
              {/* TODO: Fetch companies dynamically */}
              {Array.from(new Set(bankAccounts.map(a => a.companyId))).map(id => (
                <option key={id} value={id}>Şirket {id}</option>
              ))}
            </select>
            <select
              value={filters.bankId}
              onChange={(e) => setFilters(prev => ({ ...prev, bankId: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Bankalar</option>
              {banks.map(bank => (
                <option key={bank.id} value={bank.id}>{bank.name}</option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredAccounts.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="bg-white rounded-lg border p-12 text-center shadow-sm">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Veriler yükleniyor...</p>
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="bg-white rounded-lg border p-12 text-center shadow-sm">
            <div className="text-gray-400 mb-4">
              <Banknote className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Banka hesabı bulunamadı</h3>
            <p className="text-gray-600 mb-6">
              {Object.values(filters).some(f => f)
                ? 'Arama kriterlerinizi değiştirmeyi deneyin.'
                : 'İlk banka hesabını oluşturun.'
              }
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Yeni Banka Hesap
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {currentItems.map((account) => (
                <div key={account.bankAccountId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <div className="p-1 bg-slate-100 rounded border border-slate-200 mr-2">
                        <Banknote className="w-3 h-3" />
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(account.isActive)}`}>
                        {account.bankaccountCode}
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
                        onClick={() => handleDelete(account.bankAccountId)}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-xs text-gray-500 font-mono mb-1">{account.bankaccountCode}</p>
                    <h3 className="font-medium text-gray-900 text-sm leading-tight">{account.bankaccountName}</h3>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">Banka: {account.bankName}</p>
                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">Şube: {account.bankCode}</p>
                  </div>

                  <div className="space-y-1 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Durum:</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                        account.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                      }`}>
                        {account.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Building2 className="w-3 h-3 mr-1" />
                      <span>Şube: {account.branchName} ({account.branchId})</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Hash className="w-3 h-3 mr-1" />
                      <span>Şirket: {account.companyName} ({account.companyId})</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <User className="w-3 h-3 mr-1" />
                      <span>Oluşturan: {account.createdUserCode}</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 border-t pt-2">
                    <p>{formatDate(account.creationDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-white rounded border overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Hesap Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Banka Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Organizasyon
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturan & Tarih
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((account) => (
                      <tr key={account.bankAccountId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-1 bg-slate-100 rounded mr-3">
                              <Banknote className="w-3 h-3" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {account.bankaccountCode}
                              </div>
                              <div className="text-xs text-gray-500">
                                {account.bankaccountName}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              {account.bankName}
                            </div>
                            <div className="flex items-center">
                              <Hash className="w-3 h-3 mr-1 text-gray-400" />
                              {account.bankCode}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                            account.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                          }`}>
                            {account.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              Şube: {account.branchName} ({account.branchId})
                            </div>
                            <div className="flex items-center">
                              <Hash className="w-3 h-3 mr-1 text-gray-400" />
                              Şirket: {account.companyName} ({account.companyId})
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center mb-1">
                              <User className="w-3 h-3 mr-1 text-gray-400" />
                              {account.createdUserCode}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                              {formatDate(account.creationDate)}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(account)}
                              disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                            >
                            <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDelete(account.bankAccountId)}
                              disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50"
                            >
                            <Trash2 className="w-3 h-3" />
                            </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, filteredAccounts.length)}</span> arası,
                toplam <span className="font-medium">{filteredAccounts.length}</span> kayıt
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-xs text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <BankAccountCardModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingCard}
          loading={isLoading}
          errors={formErrors}
          banks={banks}
        />
      </div>
    </div>
  );
};

export default BankAccountCardPage;
