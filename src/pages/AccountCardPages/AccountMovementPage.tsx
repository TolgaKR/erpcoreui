import { useState, useEffect, useCallback } from 'react';
import {
  Search, AlertCircle, CheckCircle, Calendar, FileText, 
  Download, RefreshCw, User
} from 'lucide-react';
import { AccountMovementDto, AccountBalanceDto, DocumentTypeNames, DocumentTypeColors, DocumentType } from '../../types/accountMovement';
import { AccountResponseDto } from '../../types/account';
import { AccountMovementService } from '../../services/accountMovementService';
import { AccountService } from '../../services/accountService';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const AccountMovementPage: React.FC = () => {
  const { user, loading } = useAuth();
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [movements, setMovements] = useState<AccountMovementDto[]>([]);
  const [filteredMovements, setFilteredMovements] = useState<AccountMovementDto[]>([]);
  const [balance, setBalance] = useState<AccountBalanceDto | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
      if (data.length > 0 && !selectedAccountId) {
        setSelectedAccountId(data[0].accountId);
      }
    } catch (error) {
      console.error('Error fetching accounts:', error);
      showNotification('error', 'Cari kartlar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, selectedAccountId, showNotification]);

  const fetchMovements = useCallback(async (accountId: string) => {
    if (!accountId) return;
    setIsLoading(true);
    try {
      const [movementData, balanceData] = await Promise.all([
        AccountMovementService.getAccountStatement(accountId),
        AccountMovementService.getAccountBalance(accountId)
      ]);
      setMovements(movementData);
      setBalance(balanceData);
    } catch (error) {
      console.error('Error fetching movements:', error);
      showNotification('error', 'Cari hareketler yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    if (selectedAccountId) {
      fetchMovements(selectedAccountId);
      setCurrentPage(1);
    }
  }, [selectedAccountId, fetchMovements]);

  useEffect(() => {
    let filtered = [...movements];

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(movement =>
        movement.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movement.referenceDocNo?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Belge tipi filtresi
    if (selectedDocumentType) {
      filtered = filtered.filter(movement => movement.documentType === selectedDocumentType);
    }

    // Tarih aralığı filtresi
    if (startDate) {
      filtered = filtered.filter(movement => new Date(movement.date) >= new Date(startDate));
    }
    if (endDate) {
      filtered = filtered.filter(movement => new Date(movement.date) <= new Date(endDate));
    }

    setFilteredMovements(filtered);
  }, [searchTerm, selectedDocumentType, startDate, endDate, movements]);

  const totalPages = Math.ceil(filteredMovements.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredMovements.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const formatCurrency = (amount: number, currencyCode: string = 'TRY') => {
    // Geçersiz para birimi kodlarını kontrol et
    const validCurrencyCode = currencyCode && currencyCode !== 'N/A' ? currencyCode : 'TRY';
    
    try {
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: validCurrencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (error) {
      // Hata durumunda basit formatlama kullan
      return `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${validCurrencyCode}`;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportData = () => {
    const csv = [
      ['Tarih', 'Belge Tipi', 'Belge No', 'Açıklama', 'Borç', 'Alacak', 'Para Birimi'],
      ...filteredMovements.map(mv => [
        formatDate(mv.date),
        DocumentTypeNames[mv.documentType as DocumentType],
        mv.referenceDocNo,
        mv.description,
        mv.debit.toString(),
        mv.credit.toString(),
        mv.currencyCode
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cari_hareketler_${selectedAccountId}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleRefresh = () => {
    if (selectedAccountId) {
      fetchMovements(selectedAccountId);
      showNotification('success', 'Veriler yenilendi!');
    }
  };

  // Loading kontrolü
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">Yükleniyor...</span>
        </div>
      </div>
    );
  }

  // User kontrolü
  if (!user || !companyId || !branchId) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Yetkilendirme Hatası</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Kullanıcı bilgileri alınamadı. Lütfen tekrar giriş yapın.
          </p>
        </div>
      </div>
    );
  }

  const selectedAccount = accounts.find(acc => acc.accountId === selectedAccountId);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cari Hareketler</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Cari hesap hareketlerini ve bakiyelerini görüntüleyin
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`p-4 rounded-lg flex items-center ${
          notification.type === 'success' 
            ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800' 
            : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 mr-2" />
          ) : (
            <AlertCircle className="w-5 h-5 mr-2" />
          )}
          {notification.message}
        </div>
      )}

      {/* Account Selection & Balance Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Account Selection */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Cari Hesap
          </label>
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="w-full px-4 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:text-white transition-all"
          >
            <option value="">Cari Hesap Seçin...</option>
            {accounts.map(account => (
              <option key={account.accountId} value={account.accountId}>
                {account.accountCode} - {account.accountName} {account.accountSurname}
              </option>
            ))}
          </select>
        </div>

        {/* Balance Cards */}
        {balance && (
          <>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-5 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-medium text-blue-900 dark:text-blue-300 mb-1">Toplam Borç</p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                {formatCurrency(balance.totalDebit, balance.currencyCode)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-5 rounded-lg border border-green-200 dark:border-green-800">
              <p className="text-xs font-medium text-green-900 dark:text-green-300 mb-1">Toplam Alacak</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                {formatCurrency(balance.totalCredit, balance.currencyCode)}
              </p>
            </div>

            <div className={`bg-gradient-to-br p-5 rounded-lg border ${
              balance.balance >= 0 
                ? 'from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 border-emerald-200 dark:border-emerald-800' 
                : 'from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800'
            }`}>
              <p className={`text-xs font-medium mb-1 ${
                balance.balance >= 0 
                  ? 'text-emerald-900 dark:text-emerald-300' 
                  : 'text-red-900 dark:text-red-300'
              }`}>
                Net Bakiye
              </p>
              <p className={`text-2xl font-bold ${
                balance.balance >= 0 
                  ? 'text-emerald-700 dark:text-emerald-400' 
                  : 'text-red-700 dark:text-red-400'
              }`}>
                {formatCurrency(balance.balance, balance.currencyCode)}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-5 border border-gray-200 dark:border-gray-700">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Açıklama veya belge no ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:text-white transition-all"
              />
            </div>
            
            <select
              value={selectedDocumentType}
              onChange={(e) => setSelectedDocumentType(e.target.value)}
              className="px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:text-white transition-all"
            >
              <option value="">Tüm Belgeler</option>
              {Object.entries(DocumentTypeNames).map(([key, value]) => (
                <option key={key} value={key}>{value}</option>
              ))}
            </select>

            <div className="flex gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex-1 px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:text-white transition-all"
                placeholder="Başlangıç"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex-1 px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:text-white transition-all"
                placeholder="Bitiş"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Toplam <span className="font-semibold text-gray-900 dark:text-white">{filteredMovements.length}</span> hareket
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'cards' 
                    ? 'bg-slate-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                Kartlar
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'table' 
                    ? 'bg-slate-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                Tablo
              </button>
              <button
                onClick={exportData}
                disabled={filteredMovements.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                Dışa Aktar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {!selectedAccountId ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-base font-medium text-gray-900 dark:text-white mb-2">Cari Hesap Seçin</h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Hareketleri görüntülemek için yukarıdan bir cari hesap seçin.
          </p>
        </div>
      ) : isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-slate-600 mb-3"></div>
          <p className="text-xs text-gray-600 dark:text-gray-400">Yükleniyor...</p>
        </div>
      ) : filteredMovements.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-base font-medium text-gray-900 dark:text-white mb-2">Hareket bulunamadı</h3>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
            {searchTerm || selectedDocumentType || startDate || endDate
              ? 'Arama kriterlerinize uygun hareket bulunamadı.'
              : 'Bu cari hesaba ait henüz hareket kaydı yok.'}
          </p>
        </div>
      ) : (
        <>
          {/* Cards View */}
          {viewMode === 'cards' && (
            <div className="space-y-3">
              {currentItems.map((movement) => {
                const colors = DocumentTypeColors[movement.documentType as DocumentType] || { 
                  badge: 'bg-gray-100 text-gray-800', 
                  text: 'text-gray-600' 
                };
                return (
                  <div 
                    key={movement.movementId} 
                    className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-3 py-1 ${colors.badge} rounded-full text-xs font-semibold`}>
                            {DocumentTypeNames[movement.documentType as DocumentType] || movement.documentType}
                          </span>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {movement.referenceDocNo}
                          </span>
                        </div>
                        <p className="text-base text-gray-900 dark:text-white font-medium mb-2">
                          {movement.description}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <Calendar className="w-4 h-4" />
                          {formatDate(movement.date)}
                        </div>
                      </div>
                      <div className="flex md:flex-col items-center md:items-end gap-4 md:gap-2 md:min-w-[140px]">
                        {movement.debit > 0 && (
                          <div className="text-right">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Borç</p>
                            <p className="text-lg font-bold text-red-600 dark:text-red-400">
                              {formatCurrency(movement.debit, movement.currencyCode)}
                            </p>
                          </div>
                        )}
                        {movement.credit > 0 && (
                          <div className="text-right">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Alacak</p>
                            <p className="text-lg font-bold text-green-600 dark:text-green-400">
                              {formatCurrency(movement.credit, movement.currencyCode)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Table View */}
          {viewMode === 'table' && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Tarih
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Belge Tipi
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Belge No
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Açıklama
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Borç
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Alacak
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {currentItems.map((movement) => {
                      const colors = DocumentTypeColors[movement.documentType as DocumentType] || { 
                        badge: 'bg-gray-100 text-gray-800', 
                        text: 'text-gray-600' 
                      };
                      return (
                        <tr key={movement.movementId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center text-sm text-gray-900 dark:text-white">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                              {new Date(movement.date).toLocaleDateString('tr-TR')}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${colors.badge}`}>
                              {DocumentTypeNames[movement.documentType as DocumentType] || movement.documentType}
                            </span>
                          </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">{movement.referenceDocNo}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white max-w-md truncate">
                            {movement.description}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                            {movement.debit > 0 ? formatCurrency(movement.debit, movement.currencyCode) : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                            {movement.credit > 0 ? formatCurrency(movement.credit, movement.currencyCode) : '-'}
                          </span>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700 dark:text-gray-400">
              <span className="font-semibold">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> - <span className="font-semibold">{Math.min(currentPage * ITEMS_PER_PAGE, filteredMovements.length)}</span> arası,
              toplam <span className="font-semibold">{filteredMovements.length}</span> kayıt
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Önceki
              </button>
              <span className="px-4 py-2 text-sm font-semibold text-gray-900 dark:text-white">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Sonraki
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountMovementPage;

