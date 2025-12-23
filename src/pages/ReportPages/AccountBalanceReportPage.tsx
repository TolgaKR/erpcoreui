import { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle, CheckCircle, Download,
  RefreshCw, FileText, DollarSign, TrendingUp, TrendingDown, User, Wallet
} from 'lucide-react';
import { AccountBalanceDto } from '../../types/accountMovement';
import { AccountResponseDto } from '../../types/account';
import { ReportService } from '../../services/reportService';
import { AccountService } from '../../services/accountService';
import { useAuth } from '../../context';

const AccountBalanceReportPage = () => {
  const { user, loading } = useAuth();
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<AccountResponseDto | null>(null);
  const [balance, setBalance] = useState<AccountBalanceDto | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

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
    } catch (error) {
      console.error('Error fetching accounts:', error);
      showNotification('error', 'Cari hesaplar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchBalance = useCallback(async () => {
    if (!selectedAccountId) {
      showNotification('error', 'Lütfen bir cari hesap seçiniz.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await ReportService.getAccountBalance(selectedAccountId);
      console.log('💰 Account Balance Data:', data); // Debug log
      console.log('💰 Total Debit:', data?.totalDebit, typeof data?.totalDebit); // Debug log
      console.log('💰 Total Credit:', data?.totalCredit, typeof data?.totalCredit); // Debug log
      console.log('💰 Balance:', data?.balance, typeof data?.balance); // Debug log
      
      // Veriyi normalize et (string ise number'a çevir)
      if (data) {
        const normalizedData: AccountBalanceDto = {
          ...data,
          totalDebit: typeof data.totalDebit === 'string' ? parseFloat(data.totalDebit) : (data.totalDebit || 0),
          totalCredit: typeof data.totalCredit === 'string' ? parseFloat(data.totalCredit) : (data.totalCredit || 0),
          balance: typeof data.balance === 'string' ? parseFloat(data.balance) : (data.balance || 0),
        };
        
        // NaN kontrolü
        if (isNaN(normalizedData.totalDebit)) normalizedData.totalDebit = 0;
        if (isNaN(normalizedData.totalCredit)) normalizedData.totalCredit = 0;
        if (isNaN(normalizedData.balance)) normalizedData.balance = 0;
        
        console.log('💰 Normalized Data:', normalizedData); // Debug log
        setBalance(normalizedData);
      } else {
        setBalance(null);
      }
      
      // Seçili cariyi bul
      const account = accounts.find(a => a.accountId === selectedAccountId);
      setSelectedAccount(account || null);
      
      showNotification('success', 'Bakiye bilgisi başarıyla yüklendi.');
    } catch (error: any) {
      console.error('Error fetching account balance:', error);
      showNotification('error', error.response?.data?.message || 'Bakiye yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedAccountId, accounts, showNotification]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  // Cari seçildiğinde otomatik olarak bakiye yükle
  useEffect(() => {
    if (selectedAccountId && accounts.length > 0) {
      console.log('🔄 Auto-fetching balance for account:', selectedAccountId); // Debug log
      fetchBalance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAccountId, accounts.length]);

  const handleAccountChange = (accountId: string) => {
    setSelectedAccountId(accountId);
    setBalance(null);
    setSelectedAccount(null);
  };

  const handleRefresh = () => {
    fetchBalance();
  };

  const exportToCSV = () => {
    if (!balance) return;

    const headers = ['Cari Kodu', 'Cari Adı', 'Toplam Borç', 'Toplam Alacak', 'Net Bakiye', 'Para Birimi', 'Durum'];
    const rows = [[
      selectedAccount?.accountCode || '',
      selectedAccount?.accountName || balance.accountName || '',
      balance.totalDebit.toString(),
      balance.totalCredit.toString(),
      balance.balance.toString(),
      balance.currencyCode || 'TRY',
      balance.balance >= 0 ? 'Alacaklı' : 'Borçlu'
    ]];

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cari-bakiye-${selectedAccount?.accountCode || 'rapor'}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const formatCurrency = (amount: number | string | null | undefined, currencyCode: string = 'TRY') => {
    // Null, undefined veya boş string kontrolü
    if (amount === null || amount === undefined || amount === '') {
      return formatCurrency(0, currencyCode);
    }
    
    // String ise number'a çevir
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // NaN kontrolü
    if (isNaN(numAmount)) {
      console.warn('⚠️ Invalid amount value:', amount);
      return formatCurrency(0, currencyCode);
    }
    
    const validCurrencyCode = currencyCode && currencyCode !== 'N/A' ? currencyCode : 'TRY';
    try {
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: validCurrencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(numAmount);
    } catch (error) {
      return `${numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${validCurrencyCode}`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cari Durum Bakiye Raporu</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Cari hesap bakiyesini görüntüleyin ve analiz edin
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={isLoading || !selectedAccountId}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Bakiye Yükle
            </button>
            <button
              onClick={exportToCSV}
              disabled={!balance}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              CSV İndir
            </button>
          </div>
        </div>
      </div>

      {/* Cari Seçimi */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Cari Hesap Seçimi</h3>
        </div>
        <select
          value={selectedAccountId}
          onChange={(e) => handleAccountChange(e.target.value)}
          className="w-full md:w-1/2 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Cari Hesap Seçiniz *</option>
          {accounts.map(account => (
            <option key={account.accountId} value={account.accountId}>
              {account.accountCode} - {account.accountName}
            </option>
          ))}
        </select>
        {selectedAccount && (
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              <span className="font-semibold">Seçili Cari:</span> {selectedAccount.accountCode} - {selectedAccount.accountName}
            </p>
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-3" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Bakiye yükleniyor...</p>
        </div>
      ) : !selectedAccountId ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center border border-gray-200 dark:border-gray-700">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Cari Hesap Seçiniz
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Bakiye görüntülemek için yukarıdan bir cari hesap seçiniz.
          </p>
        </div>
      ) : !balance ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center border border-gray-200 dark:border-gray-700">
          <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Bakiye Bulunamadı
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Bu cari hesap için bakiye bilgisi bulunamadı.
          </p>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Tekrar Dene
          </button>
        </div>
      ) : (
        <>
          {/* Balance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Toplam Borç */}
            <div className="bg-gradient-to-br from-red-50 to-rose-100 dark:from-red-900/20 dark:to-rose-800/20 p-6 rounded-lg border border-red-200 dark:border-red-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-medium text-red-900 dark:text-red-300 mb-1 uppercase">Toplam Borç</p>
                  <p className="text-3xl font-bold text-red-700 dark:text-red-400">
                    {formatCurrency(balance.totalDebit, balance.currencyCode)}
                  </p>
                </div>
                <div className="p-4 bg-red-600 rounded-lg">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="pt-4 border-t border-red-200 dark:border-red-700">
                <p className="text-xs text-red-800 dark:text-red-300">
                  Cari hesabın toplam borç tutarı
                </p>
              </div>
            </div>

            {/* Toplam Alacak */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-800/20 p-6 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-medium text-green-900 dark:text-green-300 mb-1 uppercase">Toplam Alacak</p>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                    {formatCurrency(balance.totalCredit, balance.currencyCode)}
                  </p>
                </div>
                <div className="p-4 bg-green-600 rounded-lg">
                  <TrendingDown className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="pt-4 border-t border-green-200 dark:border-green-700">
                <p className="text-xs text-green-800 dark:text-green-300">
                  Cari hesabın toplam alacak tutarı
                </p>
              </div>
            </div>

            {/* Net Bakiye */}
            <div className={`p-6 rounded-lg border ${
              balance.balance >= 0
                ? 'bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-800/20 border-blue-200 dark:border-blue-800'
                : 'bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/20 dark:to-amber-800/20 border-orange-200 dark:border-orange-800'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-medium mb-1 uppercase ${
                    balance.balance >= 0
                      ? 'text-blue-900 dark:text-blue-300'
                      : 'text-orange-900 dark:text-orange-300'
                  }">Net Bakiye</p>
                  <p className={`text-3xl font-bold ${
                    balance.balance >= 0
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-orange-700 dark:text-orange-400'
                  }`}>
                    {formatCurrency(Math.abs(balance.balance), balance.currencyCode)}
                  </p>
                  <p className={`text-xs font-semibold mt-2 ${
                    balance.balance >= 0
                      ? 'text-blue-800 dark:text-blue-300'
                      : 'text-orange-800 dark:text-orange-300'
                  }`}>
                    {balance.balance >= 0 ? '✓ Alacaklı' : '⚠ Borçlu'}
                  </p>
                </div>
                <div className={`p-4 rounded-lg ${
                  balance.balance >= 0 ? 'bg-blue-600' : 'bg-orange-600'
                }`}>
                  <Wallet className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className={`pt-4 border-t ${
                balance.balance >= 0
                  ? 'border-blue-200 dark:border-blue-700'
                  : 'border-orange-200 dark:border-orange-700'
              }`}>
                <p className={`text-xs ${
                  balance.balance >= 0
                    ? 'text-blue-800 dark:text-blue-300'
                    : 'text-orange-800 dark:text-orange-300'
                }`}>
                  {balance.balance >= 0 
                    ? 'Cari hesap alacaklı durumda'
                    : 'Cari hesap borçlu durumda'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Balance Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Detaylı Bakiye Bilgisi</h3>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Cari Kodu:</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {selectedAccount?.accountCode || balance.accountName || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Cari Adı:</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {selectedAccount?.accountName || balance.accountName || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Para Birimi:</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {balance.currencyCode || 'TRY'}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <span className="text-sm font-medium text-red-700 dark:text-red-300">Toplam Borç:</span>
                    <span className="text-lg font-bold text-red-700 dark:text-red-400">
                      {formatCurrency(balance.totalDebit, balance.currencyCode)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <span className="text-sm font-medium text-green-700 dark:text-green-300">Toplam Alacak:</span>
                    <span className="text-lg font-bold text-green-700 dark:text-green-400">
                      {formatCurrency(balance.totalCredit, balance.currencyCode)}
                    </span>
                  </div>
                  <div className={`flex justify-between items-center p-4 rounded-lg border ${
                    balance.balance >= 0
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                      : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                  }`}>
                    <span className={`text-sm font-medium ${
                      balance.balance >= 0
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-orange-700 dark:text-orange-300'
                    }`}>
                      Net Bakiye:
                    </span>
                    <span className={`text-xl font-bold ${
                      balance.balance >= 0
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-orange-700 dark:text-orange-400'
                    }`}>
                      {formatCurrency(Math.abs(balance.balance), balance.currencyCode)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AccountBalanceReportPage;

