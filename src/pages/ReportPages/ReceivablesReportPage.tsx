import { useState, useEffect, useCallback } from 'react';
import {
  Search, AlertCircle, CheckCircle, Download,
  RefreshCw, FileText, Calendar, DollarSign, TrendingUp, Filter
} from 'lucide-react';
import { ReceivablesReportDto } from '../../types/receivablesReport';
import { ReportService } from '../../services/reportService';
import { useAuth } from '../../context';

const ReceivablesReportPage = () => {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<ReceivablesReportDto[]>([]);
  const [filteredReports, setFilteredReports] = useState<ReceivablesReportDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  // Tarih filtreleri
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(1); // Ayın ilk günü
    return date.toISOString().slice(0, 16);
  });
  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setHours(23, 59, 59, 999);
    return date.toISOString().slice(0, 16);
  });

  // Diğer filtreler
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  const companyId = user?.companyId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchReport = useCallback(async () => {
    if (!companyId) return;
    
    // Tarih formatını ISO 8601'e çevir (LocalDateTime formatı)
    const startDateTime = startDate ? new Date(startDate).toISOString().slice(0, 19) : '';
    const endDateTime = endDate ? new Date(endDate).toISOString().slice(0, 19) : '';

    if (!startDateTime || !endDateTime) {
      showNotification('error', 'Lütfen başlangıç ve bitiş tarihlerini seçiniz.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await ReportService.getReceivablesReport(companyId, startDateTime, endDateTime);
      setReports(data);
      showNotification('success', 'Rapor başarıyla yüklendi.');
    } catch (error: any) {
      console.error('Error fetching receivables report:', error);
      showNotification('error', error.response?.data?.message || 'Rapor yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, startDate, endDate, showNotification]);

  useEffect(() => {
    let filtered = [...reports];

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.accountName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.accountCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Belge tipi filtresi
    if (selectedDocumentType) {
      filtered = filtered.filter(r => r.documentType === selectedDocumentType);
    }

    // Cari filtresi
    if (selectedAccountId) {
      filtered = filtered.filter(r => r.accountId === selectedAccountId);
    }

    setFilteredReports(filtered);
    setCurrentPage(1);
  }, [reports, searchTerm, selectedDocumentType, selectedAccountId]);

  const handleRefresh = () => {
    fetchReport();
  };

  const exportToCSV = () => {
    const headers = ['Cari Kodu', 'Cari Adı', 'Cari Tipi', 'Belge Tipi', 'Belge No', 'Tarih', 'Borç', 'Alacak', 'Bakiye', 'Para Birimi', 'Vade Tarihi', 'Açıklama'];
    const rows = filteredReports.map(r => [
      r.accountCode || '',
      r.accountName || '',
      r.accountType || '',
      r.documentType || '',
      r.documentNo || '',
      new Date(r.date).toLocaleDateString('tr-TR'),
      r.debit.toString(),
      r.credit.toString(),
      r.balance.toString(),
      r.currencyCode || 'TRY',
      r.dueDate ? new Date(r.dueDate).toLocaleDateString('tr-TR') : '',
      r.description || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `alacak-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const formatCurrency = (amount: number, currencyCode: string = 'TRY') => {
    const validCurrencyCode = currencyCode && currencyCode !== 'N/A' ? currencyCode : 'TRY';
    try {
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: validCurrencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (error) {
      return `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${validCurrencyCode}`;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTotalBalance = () => {
    return filteredReports.reduce((sum, r) => sum + r.balance, 0);
  };

  const getTotalDebit = () => {
    return filteredReports.reduce((sum, r) => sum + r.debit, 0);
  };

  const getTotalCredit = () => {
    return filteredReports.reduce((sum, r) => sum + r.credit, 0);
  };

  const getUniqueDocumentTypes = () => {
    return Array.from(new Set(reports.map(r => r.documentType))).filter(Boolean);
  };

  const getUniqueAccounts = () => {
    const uniqueAccounts = new Map<string, { accountId: string; accountCode: string; accountName: string }>();
    reports.forEach(r => {
      if (r.accountId && !uniqueAccounts.has(r.accountId)) {
        uniqueAccounts.set(r.accountId, {
          accountId: r.accountId,
          accountCode: r.accountCode || '',
          accountName: r.accountName || ''
        });
      }
    });
    return Array.from(uniqueAccounts.values());
  };

  const paginatedData = filteredReports.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredReports.length / ITEMS_PER_PAGE);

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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Alacak Raporu</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Müşteri alacaklarını görüntüleyin ve analiz edin
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Raporu Yükle
            </button>
            <button
              onClick={exportToCSV}
              disabled={filteredReports.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              CSV İndir
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-800/20 p-5 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-green-900 dark:text-green-300 mb-1">Toplam Kayıt</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                {filteredReports.length}
              </p>
            </div>
            <div className="p-3 bg-green-600 rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-5 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-blue-900 dark:text-blue-300 mb-1">Toplam Borç</p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                {formatCurrency(getTotalDebit())}
              </p>
            </div>
            <div className="p-3 bg-blue-600 rounded-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/20 dark:to-amber-800/20 p-5 rounded-lg border border-orange-200 dark:border-orange-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-orange-900 dark:text-orange-300 mb-1">Toplam Alacak</p>
              <p className="text-2xl font-bold text-orange-700 dark:text-orange-400">
                {formatCurrency(getTotalCredit())}
              </p>
            </div>
            <div className="p-3 bg-orange-600 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-purple-900/20 dark:to-indigo-800/20 p-5 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-purple-900 dark:text-purple-300 mb-1">Net Bakiye</p>
              <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">
                {formatCurrency(getTotalBalance())}
              </p>
            </div>
            <div className="p-3 bg-purple-600 rounded-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Filtreler</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {/* Tarih Aralığı - Başlangıç */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1 uppercase">
              Başlangıç Tarihi *
            </label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>

          {/* Tarih Aralığı - Bitiş */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1 uppercase">
              Bitiş Tarihi *
            </label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>

          {/* Belge Tipi */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1 uppercase">
              Belge Tipi
            </label>
            <select
              value={selectedDocumentType}
              onChange={(e) => setSelectedDocumentType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-green-500"
            >
              <option value="">Tüm Belge Tipleri</option>
              {getUniqueDocumentTypes().map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Cari */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1 uppercase">
              Cari
            </label>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-green-500"
            >
              <option value="">Tüm Cariler</option>
              {getUniqueAccounts().map(account => (
                <option key={account.accountId} value={account.accountId}>
                  {account.accountCode} - {account.accountName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Arama */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Cari kodu, adı, belge no veya açıklama ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <RefreshCw className="w-8 h-8 animate-spin text-green-600 mb-3" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Rapor yükleniyor...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center border border-gray-200 dark:border-gray-700">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {reports.length === 0 ? 'Rapor Bulunamadı' : 'Filtrelenmiş Sonuç Yok'}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {reports.length === 0 
              ? 'Raporu görüntülemek için tarih aralığını seçip "Raporu Yükle" butonuna tıklayın.'
              : 'Seçilen filtre kriterlerine uygun kayıt bulunamadı.'
            }
          </p>
          {reports.length === 0 && (
            <button
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Raporu Yükle
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Table View */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Cari Kodu</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Cari Adı</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Belge Tipi</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Belge No</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Tarih</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Borç</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Alacak</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Bakiye</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">Vade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedData.map((report, index) => (
                    <tr key={`${report.accountId}-${report.date}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-900/30">
                      <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">
                        {report.accountCode || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-900 dark:text-white">
                        {report.accountName || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          {report.documentType || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {report.documentNo || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {formatDate(report.date)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-blue-600 dark:text-blue-400">
                        {formatCurrency(report.debit, report.currencyCode)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-orange-600 dark:text-orange-400">
                        {formatCurrency(report.credit, report.currencyCode)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(report.balance, report.currencyCode)}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {report.dueDate ? formatDate(report.dueDate) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {filteredReports.length > 0 && (
                  <tfoot className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <td colSpan={5} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white text-right">
                        Toplam:
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(getTotalDebit())}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-orange-600 dark:text-orange-400">
                        {formatCurrency(getTotalCredit())}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(getTotalBalance())}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Sayfa <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span>
                {' '}(<span className="font-medium">{filteredReports.length}</span> kayıt)
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Önceki
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sonraki
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReceivablesReportPage;























