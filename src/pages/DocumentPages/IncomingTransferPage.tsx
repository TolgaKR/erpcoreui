import { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle, CheckCircle, Plus, Edit, Trash2, FileText
} from 'lucide-react';
import IncomingTransferModal from '../../modals/incomingTransfer/IncomingTransferModal';
import { IncomingTransferRequestDto, IncomingTransferResponseDto } from '../../types/incomingTransfer';
import { AccountResponseDto } from '../../types/account';
import { BankAccountResponseDto } from '../../types/bankAccount';
import { CurrencyResponseDto } from '../../types/currency';
import { IncomingTransferService } from '../../services/incomingTransferService';
import { AccountService } from '../../services/accountService';
import { BankAccountService } from '../../services/bankAccountService';
import { CurrencyService } from '../../services/currencyService';
import { BusinessCenterService } from '../../services/businessCenterService';
import { useAuth } from '../../context';
import { BusinessCenterResponseDto } from '../../types/businessCenter';
import { DocumentStatusBadge } from '../../components/common/DocumentStatusBadge';

interface FormErrors {
  [key: string]: string;
}

const IncomingTransferPage = () => {
  const { user, loading } = useAuth();
  const [transfers, setTransfers] = useState<IncomingTransferResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [filteredTransfers, setFilteredTransfers] = useState<IncomingTransferResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedBankAccountId, setSelectedBankAccountId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<IncomingTransferResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchTransfers = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await IncomingTransferService.getTransfersByCompanyId(companyId);
      setTransfers(data);
    } catch (error) {
      console.error('Error fetching incoming transfers:', error);
      showNotification('error', 'Gelen havaleler yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  const fetchAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    }
  }, [companyId, branchId]);

  const fetchBankAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await BankAccountService.getAllBankAccountsByCompanyAndBranch(companyId, branchId);
      setBankAccounts(data);
    } catch (error) {
      console.error('Error fetching bank accounts:', error);
    }
  }, [companyId, branchId]);

  const fetchCurrencies = useCallback(async () => {
    try {
      const data = await CurrencyService.getAllCurrencies();
      setCurrencies(data);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  }, []);

  const fetchBusinessCenters = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await BusinessCenterService.getAllBusinessCentersByCompany(companyId);
      setBusinessCenters(data.filter(bc => bc.businessCenterId));
    } catch (error) {
      console.error('Error fetching business centers:', error);
      showNotification('error', 'İş merkezleri yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    fetchTransfers();
    fetchAccounts();
    fetchBankAccounts();
    fetchCurrencies();
    fetchBusinessCenters();
  }, [fetchTransfers, fetchAccounts, fetchBankAccounts, fetchCurrencies, fetchBusinessCenters]);

  useEffect(() => {
    let filtered = [...transfers];

    if (searchTerm) {
      filtered = filtered.filter(transfer =>
        transfer.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transfer.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transfer.accountName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedAccountId) {
      filtered = filtered.filter(transfer => transfer.accountId === selectedAccountId);
    }

    if (selectedBankAccountId) {
      filtered = filtered.filter(transfer => transfer.bankAccountId === selectedBankAccountId);
    }

    if (startDate) {
      filtered = filtered.filter(transfer => new Date(transfer.date) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(transfer => new Date(transfer.date) <= new Date(endDate));
    }

    setFilteredTransfers(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedAccountId, selectedBankAccountId, startDate, endDate, transfers]);

  const totalPages = Math.ceil(filteredTransfers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredTransfers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const filteredTotalAmount = filteredTransfers.reduce((sum, t) => sum + (t.amount || 0), 0);
  const filteredDistinctAccountCount = new Set(
    filteredTransfers.map(t => t.accountId).filter(Boolean)
  ).size;


  const handleSubmit = async (data: IncomingTransferRequestDto) => {
    setIsLoading(true);
    try {
      if (editingTransfer) {
        await IncomingTransferService.updateTransfer(editingTransfer.transferId, data);
        showNotification('success', 'Gelen havale başarıyla güncellendi!');
      } else {
        await IncomingTransferService.createTransfer(data);
        showNotification('success', 'Gelen havale başarıyla oluşturuldu!');
      }
      setIsModalOpen(false);
      setEditingTransfer(null);
      await fetchTransfers();
    } catch (error: unknown) {
      console.error('Error saving transfer:', error);
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

      const err = asRecord(error);
      const response = asRecord(err?.response);
      const dataRec = asRecord(response?.data);

      const message =
        asString(dataRec?.message) ||
        asString(err?.message) ||
        'Gelen havale kaydedilirken bir hata oluştu.';

      showNotification('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (transfer: IncomingTransferResponseDto) => {
    setEditingTransfer(transfer);
    setIsModalOpen(true);
  };

  const handleDelete = async (transferId: string) => {
    if (!window.confirm('Bu gelen havale kaydını silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await IncomingTransferService.deleteTransfer(transferId);
      showNotification('success', 'Gelen havale başarıyla silindi!');
      await fetchTransfers();
    } catch (error: unknown) {
      console.error('Error deleting transfer:', error);
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

      const err = asRecord(error);
      const response = asRecord(err?.response);
      const dataRec = asRecord(response?.data);

      const message =
        asString(dataRec?.message) ||
        asString(err?.message) ||
        'Gelen havale silinirken bir hata oluştu.';

      showNotification('error', message);
    } finally {
      setIsLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
          <span className="ml-3 text-gray-600">Yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (!user || !companyId || !branchId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded border p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Yetkilendirme Hatası</h3>
          <p className="text-sm text-gray-600">
            Kullanıcı bilgileri alınamadı. Lütfen tekrar giriş yapın.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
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
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Gelen Havaleler</h1>
              <p className="text-sm text-gray-600 mt-0.5">Müşterilerden gelen havale işlemlerini görüntüleyin ve yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingTransfer(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Gelen Havale
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam İşlem</p>
            <p className="text-xl font-semibold text-gray-900">{transfers.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Filtrelenen</p>
            <p className="text-xl font-semibold text-gray-900">{filteredTransfers.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Tutar</p>
            <p className="text-xl font-semibold text-gray-900">{filteredTotalAmount.toFixed(2)} ₺</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Farklı Cari</p>
            <p className="text-xl font-semibold text-gray-900">{filteredDistinctAccountCount}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Dekont no, açıklama, cari ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Cari Hesaplar</option>
              {accounts.map(account => (
                <option key={account.accountId} value={account.accountId}>
                  {account.accountCode} - {account.accountName}
                </option>
              ))}
            </select>
            <select
              value={selectedBankAccountId}
              onChange={(e) => setSelectedBankAccountId(e.target.value)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Banka Hesapları</option>
              {bankAccounts.map(bank => (
                <option key={bank.bankAccountId} value={bank.bankAccountId}>
                  {bank.bankaccountName}
                </option>
              ))}
            </select>
            <div className="flex gap-3">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-1/2 px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-1/2 px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : filteredTransfers.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Gelen havale bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedAccountId || selectedBankAccountId || startDate || endDate
                ? 'Arama kriterlerinize uygun gelen havale bulunamadı.'
                : 'Henüz gelen havale oluşturulmamış.'}
            </p>
            <button
              onClick={() => {
                setEditingTransfer(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Gelen Havaleyi Oluştur
            </button>
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dekont No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tarih
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cari Hesap
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Banka Hesabı
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Toplam Tutar
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((transfer) => (
                    <tr key={transfer.transferId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{transfer.documentNo || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {transfer.date ? new Date(transfer.date).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DocumentStatusBadge status={(transfer as { status?: string }).status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{transfer.accountName || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{transfer.bankAccountName || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(transfer.amount || 0).toFixed(2)} {transfer.currencyCode || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(transfer)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(transfer.transferId)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                            title="Sil"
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> - <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filteredTransfers.length)}</span> arası,
                toplam <span className="font-medium">{filteredTransfers.length}</span> kayıt
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-sm text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <IncomingTransferModal
          open={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTransfer(null);
            setFormErrors({});
          }}
          onSubmit={handleSubmit}
          initialData={editingTransfer}
          loading={isLoading}
          errors={formErrors}
          accounts={accounts}
          bankAccounts={bankAccounts}
          currencies={currencies}
          businessCenters={businessCenters}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default IncomingTransferPage;
