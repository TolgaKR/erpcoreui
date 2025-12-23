import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  AlertCircle,
  CheckCircle,
  Download,
  RefreshCw,
  FileText,
  DollarSign,
  Box,
} from 'lucide-react';
import type { ApexOptions } from 'apexcharts';
import ReactApexChart from 'react-apexcharts';
import { CashFlowReportDto } from '../../types/cashFlowReport';
import { ReportService } from '../../services/reportService';
import { useAuth } from '../../context';

const CashFlowReportPage = () => {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<CashFlowReportDto[]>([]);
  const [filteredReports, setFilteredReports] = useState<CashFlowReportDto[]>([]);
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
  const [selectedTransactionType, setSelectedTransactionType] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState('TRY');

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
      const data = await ReportService.getCashFlowReport(companyId, startDateTime, endDateTime);
      setReports(data || []);
      showNotification('success', 'Rapor başarıyla yüklendi.');
    } catch (error: any) {
      console.error('Error fetching cash flow report:', error);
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
        (r.cashName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.bankAccountName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.documentNo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.accountName || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Belge tipi filtresi
    if (selectedDocumentType) {
      filtered = filtered.filter(r => r.documentType === selectedDocumentType);
    }

    // İşlem tipi filtresi (Giriş/Çıkış)
    if (selectedTransactionType) {
      filtered = filtered.filter(r => r.transactionType === selectedTransactionType);
    }

    // Hesap filtresi
    if (selectedAccountId) {
      filtered = filtered.filter(matchesSelectedAccount);
    }

    // Para birimi filtresi
    if (selectedCurrencyCode) {
      filtered = filtered.filter(r => (r.currencyCode || 'TRY') === selectedCurrencyCode);
    }

    setFilteredReports(filtered);
    setCurrentPage(1);
  }, [reports, searchTerm, selectedDocumentType, selectedTransactionType, selectedAccountId, selectedCurrencyCode]);

  const handleRefresh = () => {
    fetchReport();
  };

  const exportToPDF = () => {
    // TODO: PDF export implementation will be added.
  };

  const exportToCSV = () => {
    const headers = ['Hesap Tipi', 'Kasa/Banka Adı', 'Belge Tipi', 'Belge No', 'Tarih', 'İşlem Tipi', 'Tutar', 'Para Birimi', 'Cari', 'Açıklama'];
    const rows = filteredReports.map(r => [
      r.accountType || '',
      r.cashName || r.bankAccountName || '',
      r.documentType || '',
      r.documentNo || '',
      new Date(r.date).toLocaleDateString('tr-TR'),
      r.transactionType === 'IN' ? 'Giriş' : 'Çıkış',
      r.amount.toString(),
      r.currencyCode || 'TRY',
      r.accountName || '',
      r.description || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `nakit-akis-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const formatNumber = (num: number | string | null | undefined) => {
    const n = typeof num === 'string' ? parseFloat(num) : (num ?? 0);
    if (Number.isNaN(n)) return 0;
    return n;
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

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('tr-TR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTotalIn = () => {
    return filteredReports
      .filter(r => r.transactionType === 'IN')
      .reduce((sum, r) => {
        const amount = formatNumber(r.amount);
        return sum + amount;
      }, 0);
  };

  const getTotalOut = () => {
    return filteredReports
      .filter(r => r.transactionType === 'OUT')
      .reduce((sum, r) => {
        const amount = formatNumber(r.amount);
        return sum + amount;
      }, 0);
  };

  const getNetAmount = () => {
    return getTotalIn() - getTotalOut();
  };

  const getUniqueDocumentTypes = () => {
    return Array.from(new Set(reports.map(r => r.documentType))).filter(Boolean);
  };

  const getUniqueCurrencies = () => {
    return Array.from(new Set(reports.map(r => r.currencyCode).filter(Boolean)));
  };

  const getUniqueAccounts = () => {
    const unique = new Map<string, { id: string; label: string }>();
    reports.forEach(r => {
      if (r.accountType === 'CASH' && r.cashId) {
        const id = `CASH:${r.cashId}`;
        if (!unique.has(id)) unique.set(id, { id, label: r.cashName || 'Kasa' });
      } else if (r.accountType === 'BANK_ACCOUNT' && r.bankAccountId) {
        const id = `BANK:${r.bankAccountId}`;
        if (!unique.has(id)) unique.set(id, { id, label: r.bankAccountName || 'Banka' });
      }
    });
    return Array.from(unique.values()).sort((a, b) => a.label.localeCompare(b.label, 'tr'));
  };

  const matchesSelectedAccount = (r: CashFlowReportDto) => {
    if (!selectedAccountId) return true;
    if (selectedAccountId.startsWith('CASH:')) {
      return `CASH:${r.cashId || ''}` === selectedAccountId;
    }
    if (selectedAccountId.startsWith('BANK:')) {
      return `BANK:${r.bankAccountId || ''}` === selectedAccountId;
    }
    return true;
  };

  const charts = useMemo(() => {
    const list = [...filteredReports].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 1) Günlük giriş/çıkış
    const daily = new Map<string, { inAmt: number; outAmt: number }>();
    for (const r of list) {
      const key = new Date(r.date).toISOString().slice(0, 10); // YYYY-MM-DD
      const prev = daily.get(key) ?? { inAmt: 0, outAmt: 0 };
      const amt = formatNumber(r.amount);
      if (r.transactionType === 'IN') prev.inAmt += amt;
      if (r.transactionType === 'OUT') prev.outAmt += amt;
      daily.set(key, prev);
    }
    const days = Array.from(daily.keys()).sort();
    const inSeries = days.map(d => Number((daily.get(d)?.inAmt ?? 0).toFixed(2)));
    const outSeries = days.map(d => Number((daily.get(d)?.outAmt ?? 0).toFixed(2)));
    const netSeries = days.map((d, i) => Number(((inSeries[i] ?? 0) - (outSeries[i] ?? 0)).toFixed(2)));

    // 2) Belge tipi dağılımı (hacim)
    const byDoc = new Map<string, number>();
    for (const r of list) {
      const k = r.documentType || 'N/A';
      const amt = Math.abs(formatNumber(r.amount));
      byDoc.set(k, (byDoc.get(k) ?? 0) + amt);
    }
    const docSorted = Array.from(byDoc.entries()).sort((a, b) => b[1] - a[1]);
    const top = docSorted.slice(0, 6);
    const rest = docSorted.slice(6);
    const donutLabels = [...top.map(x => x[0]), ...(rest.length ? ['Diğer'] : [])];
    const donutSeries = [
      ...top.map(x => Number(x[1].toFixed(2))),
      ...(rest.length ? [Number(rest.reduce((s, x) => s + x[1], 0).toFixed(2))] : [])
    ];

    const base: ApexOptions = {
      chart: { toolbar: { show: false }, animations: { enabled: true } },
      stroke: { width: 2, curve: 'smooth' },
      grid: { borderColor: '#e5e7eb' },
      dataLabels: { enabled: false },
      tooltip: { theme: 'light' },
      xaxis: { categories: days, labels: { style: { colors: '#6b7280' } } },
      yaxis: { labels: { style: { colors: '#6b7280' } } },
      legend: { labels: { colors: '#374151' } }
    };

    const inOutOptions: ApexOptions = {
      ...base,
      chart: { ...base.chart, type: 'area' },
      colors: ['#334155', '#9ca3af'],
      fill: { type: 'gradient', gradient: { opacityFrom: 0.25, opacityTo: 0.05 } },
    };

    const netOptions: ApexOptions = {
      ...base,
      chart: { ...base.chart, type: 'bar' },
      colors: ['#334155'],
      plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
    };

    const donutOptions: ApexOptions = {
      chart: { type: 'donut', toolbar: { show: false } },
      labels: donutLabels,
      legend: { position: 'bottom', labels: { colors: '#374151' } },
      colors: ['#334155', '#475569', '#64748b', '#94a3b8', '#9ca3af', '#cbd5e1', '#e5e7eb'],
      dataLabels: { enabled: true },
    };

    return {
      days,
      inOut: { options: inOutOptions, series: [{ name: 'Giriş', data: inSeries }, { name: 'Çıkış', data: outSeries }] },
      net: { options: netOptions, series: [{ name: 'Net', data: netSeries }] },
      donut: { options: donutOptions, series: donutSeries },
    };
  }, [filteredReports, selectedCurrencyCode]);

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
            <h1 className="text-lg font-semibold text-gray-900">Nakit Akış Raporu</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Kasa ve Banka giriş/çıkışlarını görüntüleyin ve analiz edin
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
          <p className="text-xs text-gray-500">Toplam Giriş</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalIn(), selectedCurrencyCode || 'TRY')}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Çıkış</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalOut(), selectedCurrencyCode || 'TRY')}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Net Tutar</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getNetAmount(), selectedCurrencyCode || 'TRY')}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 items-center mb-3">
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
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Belge Tipleri</option>
              {getUniqueDocumentTypes().map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* İşlem Tipi */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">İşlem Tipi</label>
            <select
              value={selectedTransactionType}
              onChange={(e) => setSelectedTransactionType(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm İşlemler</option>
              <option value="IN">Giriş</option>
              <option value="OUT">Çıkış</option>
            </select>
          </div>

          {/* Hesap */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Hesap</label>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Hesaplar</option>
              {getUniqueAccounts().map(a => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
          </div>

          {/* Para Birimi */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Para Birimi</label>
            <select
              value={selectedCurrencyCode}
              onChange={(e) => setSelectedCurrencyCode(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              {getUniqueCurrencies().length === 0 ? (
                <>
                  <option value="TRY">TRY</option>
                </>
              ) : (
                getUniqueCurrencies().map(c => (
                  <option key={c} value={c}>{c}</option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Arama */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Kasa/Banka adı, belge no, cari veya açıklama ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Charts */}
      {filteredReports.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="text-xs font-semibold text-gray-700 mb-2">Günlük Giriş / Çıkış</div>
            <ReactApexChart type="area" height={220} options={charts.inOut.options} series={charts.inOut.series} />
          </div>
          <div className="bg-white rounded border p-3">
            <div className="text-xs font-semibold text-gray-700 mb-2">Günlük Net Tutar</div>
            <ReactApexChart type="bar" height={220} options={charts.net.options} series={charts.net.series} />
          </div>
          <div className="bg-white rounded border p-3">
            <div className="text-xs font-semibold text-gray-700 mb-2">Belge Tipine Göre Dağılım</div>
            <ReactApexChart type="donut" height={220} options={charts.donut.options} series={charts.donut.series} />
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600 mb-3" />
          <p className="text-sm text-gray-600">Rapor yükleniyor...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white rounded border p-12 text-center">
          <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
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
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hesap</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge Tipi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge No</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">İşlem</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Tutar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Para Birimi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cari</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Açıklama</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedData.map((report, index) => {
                    const amount = formatNumber(report.amount);
                    return (
                      <tr key={`${report.cashId || report.bankAccountId}-${report.date}-${index}`} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-900 font-medium">
                          {report.cashName || report.bankAccountName || '-'}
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
                          {formatDateTime(report.date)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                            {report.transactionType === 'IN' ? 'Giriş' : 'Çıkış'}
                          </span>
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
                      <td colSpan={5} className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                        Toplam:
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                        {formatCurrency(getNetAmount(), selectedCurrencyCode || 'TRY')}
                      </td>
                      <td colSpan={3}></td>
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

export default CashFlowReportPage;































