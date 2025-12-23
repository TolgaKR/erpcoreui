import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  AlertCircle,
  CheckCircle,
  Download,
  RefreshCw,
  FileText,
  Box
} from 'lucide-react';
import { SalesReportDto } from '../../types/salesReport';
import { ReportService } from '../../services/reportService';
import { useAuth } from '../../context';

const SalesReportPage = () => {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<SalesReportDto[]>([]);
  const [filteredReports, setFilteredReports] = useState<SalesReportDto[]>([]);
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
  const [selectedStockId, setSelectedStockId] = useState('');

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
      const data = await ReportService.getSalesReport(companyId, startDateTime, endDateTime);
      setReports(data || []);
      showNotification('success', 'Rapor başarıyla yüklendi.');
    } catch (error: any) {
      console.error('Error fetching sales report:', error);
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
        r.stockName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.stockCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.accountName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Belge tipi filtresi
    if (selectedDocumentType) {
      filtered = filtered.filter(r => r.documentType === selectedDocumentType);
    }

    // Stok kartı filtresi
    if (selectedStockId) {
      filtered = filtered.filter(r => r.stockId === selectedStockId);
    }

    setFilteredReports(filtered);
    setCurrentPage(1);
  }, [reports, searchTerm, selectedDocumentType, selectedStockId]);

  const handleRefresh = () => {
    fetchReport();
  };

  const exportToPDF = () => {
    // TODO: PDF export implementation will be added.
  };

  const exportToCSV = () => {
    const headers = ['Stok Kodu', 'Stok Adı', 'Stok Kategorisi', 'Belge Tipi', 'Belge No', 'Tarih', 'Adet', 'Tutar', 'Para Birimi', 'Cari', 'Depo', 'Açıklama'];
    const rows = filteredReports.map(r => [
      r.stockCode || '',
      r.stockName || '',
      r.stockCategoryName || '',
      r.documentType || '',
      r.documentNo || '',
      new Date(r.date).toLocaleDateString('tr-TR'),
      r.quantity.toString() || '0',
      r.amount.toString(),
      r.currencyCode || 'TRY',
      r.accountName || '',
      r.warehouseName || '',
      r.description || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `satis-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const formatCurrency = (amount: number | string | null | undefined, currencyCode: string = 'TRY') => {
    if (amount === null || amount === undefined || amount === '') {
      return formatCurrency(0, currencyCode);
    }
    
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    if (isNaN(numAmount)) {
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTotalAmount = () => {
    return filteredReports.reduce((sum, r) => {
      const amount = typeof r.amount === 'string' ? parseFloat(r.amount) : (r.amount || 0);
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
  };

  const getNetAmount = () => {
    // Backend bazı ortamlarda netAmount döndürebilir; yoksa toplamı net kabul ederiz.
    return filteredReports.reduce((sum, r) => {
      const maybeNet = (r as unknown as { netAmount?: number | string }).netAmount;
      const net = maybeNet !== undefined ? maybeNet : r.amount;
      const n = typeof net === 'string' ? parseFloat(net) : (net || 0);
      return sum + (isNaN(n) ? 0 : n);
    }, 0);
  };

  const getTaxAmount = () => {
    // Backend bazı ortamlarda taxAmount döndürebilir; yoksa 0.
    return filteredReports.reduce((sum, r) => {
      const maybeTax = (r as unknown as { taxAmount?: number | string }).taxAmount;
      const t = typeof maybeTax === 'string' ? parseFloat(maybeTax) : (maybeTax || 0);
      return sum + (isNaN(t) ? 0 : t);
    }, 0);
  };

  const getUniqueDocumentTypes = () => {
    return Array.from(new Set(reports.map(r => r.documentType))).filter(Boolean);
  };

  const getUniqueStocks = () => {
    const uniqueStocks = new Map<string, { stockId: string; stockCode: string; stockName: string }>();
    reports.forEach(r => {
      if (r.stockId && !uniqueStocks.has(r.stockId)) {
        uniqueStocks.set(r.stockId, {
          stockId: r.stockId,
          stockCode: r.stockCode || '',
          stockName: r.stockName || ''
        });
      }
    });
    return Array.from(uniqueStocks.values());
  };

  const paginatedData = filteredReports.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredReports.length / ITEMS_PER_PAGE);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600 mx-auto mb-4" />
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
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
      <div className="bg-white rounded border p-4 mb-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Satış Raporu</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Satış raporunu görüntüleyin ve analiz edin
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-700 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
              Raporu Yükle
            </button>
            <button
              onClick={exportToPDF}
              disabled={filteredReports.length === 0}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText className="w-4 h-4 mr-1" />
              PDF İndir
            </button>
            <button
              onClick={exportToCSV}
              disabled={filteredReports.length === 0}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 mr-1" />
              CSV İndir
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Tutar</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalAmount(), 'TRY')}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Net Tutar</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getNetAmount(), 'TRY')}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">KDV Tutarı</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTaxAmount(), 'TRY')}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-center mb-3">
          {/* Tarih Aralığı - Başlangıç */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Başlangıç Tarihi *</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>

          {/* Tarih Aralığı - Bitiş */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Bitiş Tarihi *</label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>

          {/* Belge Tipi */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Belge Tipi</label>
            <select
              value={selectedDocumentType}
              onChange={(e) => setSelectedDocumentType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Belge Tipleri</option>
              {getUniqueDocumentTypes().map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Stok Kartı */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Stok Kartı</label>
            <select
              value={selectedStockId}
              onChange={(e) => setSelectedStockId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Stok Kartları</option>
              {getUniqueStocks().map(stock => (
                <option key={stock.stockId} value={stock.stockId}>
                  {stock.stockCode} - {stock.stockName}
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
            placeholder="Stok kodu, adı, belge no, cari veya açıklama ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600 mb-3" />
          <p className="text-sm text-gray-600">Rapor yükleniyor...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white rounded border p-12 text-center">
          <Box className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Rapor Bulunamadı</h3>
          <p className="text-sm text-gray-600 mb-6">
            Raporu görüntülemek için tarih aralığını seçip "Raporu Yükle" butonuna tıklayın.
          </p>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-700 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Raporu Yükle
          </button>
        </div>
      ) : (
        <>
          {/* Table View */}
          <div className="bg-white rounded border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok Kodu</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok Adı</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok Kategorisi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge Tipi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge No</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Adet</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Tutar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Para Birimi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cari</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Depo</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Açıklama</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedData.map((report, index) => {
                    const amount = typeof report.amount === 'string' ? parseFloat(report.amount) : (report.amount || 0);
                    const quantity = typeof report.quantity === 'string' ? parseFloat(report.quantity.toString() || '0') : (report.quantity || 0);
                    return (
                      <tr key={`${report.stockId}-${report.date}-${index}`} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-900 font-medium">
                          {report.stockCode || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-900">
                          {report.stockName || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {report.stockCategoryName || '-'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex px-2 py-1 text-xs font-medium rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {report.documentType || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {report.documentNo || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {formatDate(report.date)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-600">
                          {quantity.toLocaleString('tr-TR')}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900">
                          {formatCurrency(amount, report.currencyCode)}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {report.currencyCode || 'TRY'}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {report.accountName || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {report.warehouseName || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 truncate max-w-xs">
                          {report.description || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {filteredReports.length > 0 && (
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={6} className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                        Toplam:
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                        {/* toplam adet backend'e bağlı değil */}
                        {filteredReports.reduce((s, r) => s + (Number(r.quantity) || 0), 0).toLocaleString('tr-TR')}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                        {formatCurrency(getTotalAmount())}
                      </td>
                      <td colSpan={4}></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded border px-4 py-3 mt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Sayfa <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span>
                  {' '}(<span className="font-medium">{filteredReports.length}</span> kayıt)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Önceki
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Sonraki
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
};

export default SalesReportPage;































