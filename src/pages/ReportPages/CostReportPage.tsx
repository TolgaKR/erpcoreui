import { useState, useEffect, useCallback } from 'react';
import {
  Search, AlertCircle, CheckCircle, Download,
  RefreshCw, FileText
} from 'lucide-react';
import { CostReportDto } from '../../types/costReport';
import { ReportService } from '../../services/reportService';
import { useAuth } from '../../context';

const CostReportPage = () => {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<CostReportDto[]>([]);
  const [filteredReports, setFilteredReports] = useState<CostReportDto[]>([]);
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
  const [selectedCostId, setSelectedCostId] = useState('');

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
      const data = await ReportService.getCostReport(companyId, startDateTime, endDateTime);
      setReports(data);
      showNotification('success', 'Rapor başarıyla yüklendi.');
    } catch (error: any) {
      console.error('Error fetching cost report:', error);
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
        r.costName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.costCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Belge tipi filtresi
    if (selectedDocumentType) {
      filtered = filtered.filter(r => r.documentType === selectedDocumentType);
    }

    // Masraf kartı filtresi
    if (selectedCostId) {
      filtered = filtered.filter(r => r.costId === selectedCostId);
    }

    setFilteredReports(filtered);
    setCurrentPage(1);
  }, [reports, searchTerm, selectedDocumentType, selectedCostId]);

  const handleRefresh = () => {
    fetchReport();
  };

  const exportToPDF = () => {
    // TODO: PDF export implementation will be added.
    // For now we only match the UI in the provided design.
  };

  const exportToCSV = () => {
    const headers = ['Masraf Kodu', 'Masraf Adı', 'Masraf Grubu', 'Belge Tipi', 'Belge No', 'Tarih', 'Tutar', 'Para Birimi', 'Açıklama'];
    const rows = filteredReports.map(r => [
      r.costCode || '',
      r.costName || '',
      r.costMainGroupName || '',
      r.documentType || '',
      r.documentNo || '',
      new Date(r.date).toLocaleDateString('tr-TR'),
      r.amount.toString(),
      r.currencyCode || 'TRY',
      r.description || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `masraf-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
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

  const getTotalAmount = () => {
    return filteredReports.reduce((sum, r) => sum + r.amount, 0);
  };

  const getUniqueDocumentTypes = () => {
    return Array.from(new Set(reports.map(r => r.documentType))).filter(Boolean);
  };

  const getUniqueCosts = () => {
    const uniqueCosts = new Map<string, { costId: string; costCode: string; costName: string }>();
    reports.forEach(r => {
      if (r.costId && !uniqueCosts.has(r.costId)) {
        uniqueCosts.set(r.costId, {
          costId: r.costId,
          costCode: r.costCode || '',
          costName: r.costName || ''
        });
      }
    });
    return Array.from(uniqueCosts.values());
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
          <p className="text-gray-600 dark:text-gray-400">Yükleniyor...</p>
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
            <h1 className="text-lg font-semibold text-gray-900">Masraf Raporu</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Masraf durum raporunu görüntüleyin ve analiz edin
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-700 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Masraf</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalAmount())}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Ortalama Masraf</p>
          <p className="text-xl font-semibold text-gray-900">
            {filteredReports.length > 0 ? formatCurrency(getTotalAmount() / filteredReports.length) : formatCurrency(0)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-center mb-3">
          {/* Tarih Aralığı - Başlangıç */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Başlangıç Tarihi *
            </label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>

          {/* Tarih Aralığı - Bitiş */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Bitiş Tarihi *
            </label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>

          {/* Belge Tipi */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Belge Tipi
            </label>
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

          {/* Masraf Kartı */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Masraf Kartı
            </label>
            <select
              value={selectedCostId}
              onChange={(e) => setSelectedCostId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Masraf Kartları</option>
              {getUniqueCosts().map(cost => (
                <option key={cost.costId} value={cost.costId}>
                  {cost.costCode} - {cost.costName}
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
            placeholder="Masraf kodu, adı, belge no veya açıklama ile ara..."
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {reports.length === 0 ? 'Rapor Bulunamadı' : 'Filtrelenmiş Sonuç Yok'}
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            {reports.length === 0 
              ? 'Raporu görüntülemek için tarih aralığını seçip "Raporu Yükle" butonuna tıklayın.'
              : 'Seçilen filtre kriterlerine uygun kayıt bulunamadı.'
            }
          </p>
          {reports.length === 0 && (
            <button
              onClick={handleRefresh}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-700 hover:bg-slate-800"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              Raporu Yükle
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Table View */}
          <div className="bg-white rounded border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Masraf Kodu</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Masraf Adı</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Masraf Grubu</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge Tipi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge No</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Tutar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Para Birimi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Açıklama</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedData.map((report, index) => (
                    <tr key={`${report.costId}-${report.date}-${index}`} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 font-medium">
                        {report.costCode || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-900">
                        {report.costName || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {report.costMainGroupName || '-'}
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
                      <td className="px-4 py-3 text-right font-semibold text-slate-700">
                        {formatCurrency(report.amount, report.currencyCode)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {report.currencyCode || 'TRY'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 truncate max-w-xs">
                        {report.description || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {filteredReports.length > 0 && (
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={6} className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                        Toplam:
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-slate-700">
                        {formatCurrency(getTotalAmount())}
                      </td>
                      <td colSpan={2}></td>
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

export default CostReportPage;
































