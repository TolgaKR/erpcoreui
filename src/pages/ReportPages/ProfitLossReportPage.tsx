import { useState, useCallback } from 'react';
import {
  AlertCircle,
  CheckCircle,
  Download,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { ProfitLossReportDto } from '../../types/profitLossReport';
import { ReportService } from '../../services/reportService';
import { useAuth } from '../../context';

const ProfitLossReportPage = () => {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<ProfitLossReportDto[]>([]);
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

  const companyId = user?.companyId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchReport = useCallback(async () => {
    if (!companyId) return;
    
    const startDateTime = startDate ? new Date(startDate).toISOString().slice(0, 19) : '';
    const endDateTime = endDate ? new Date(endDate).toISOString().slice(0, 19) : '';

    if (!startDateTime || !endDateTime) {
      showNotification('error', 'Lütfen başlangıç ve bitiş tarihlerini seçiniz.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await ReportService.getProfitLossReport(companyId, startDateTime, endDateTime);
      setReports(data);
      showNotification('success', 'Rapor başarıyla yüklendi.');
    } catch (error: any) {
      console.error('Error fetching profit-loss report:', error);
      showNotification('error', error.response?.data?.message || 'Rapor yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, startDate, endDate, showNotification]);

  const handleRefresh = () => {
    fetchReport();
  };

  const exportToPDF = () => {
    // TODO: PDF export implementation will be added.
  };

  const exportToCSV = () => {
    const headers = ['Kategori', 'Alt Kategori', 'Cari Kodu', 'Cari Adı', 'Tutar', 'Para Birimi', 'Yüzde'];
    const rows = reports.map(r => [
      r.categoryName || '',
      r.subCategoryName || '',
      r.accountCode || '',
      r.accountName || '',
      r.amount.toString(),
      r.currencyCode || 'TRY',
      (r.percentage || 0).toString() + '%'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `kar-zarar-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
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

  const getTotalRevenue = () => {
    return reports
      .filter(r => r.category === 'REVENUE')
      .reduce((sum, r) => sum + r.amount, 0);
  };

  const getTotalExpense = () => {
    return reports
      .filter(r => r.category === 'EXPENSE')
      .reduce((sum, r) => sum + r.amount, 0);
  };

  const getNetProfit = () => {
    return getTotalRevenue() - getTotalExpense();
  };

  const getProfitMargin = () => {
    const revenue = getTotalRevenue();
    if (revenue === 0) return 0;
    return (getNetProfit() / revenue) * 100;
  };

  const revenueItems = reports.filter(r => r.category === 'REVENUE');
  const expenseItems = reports.filter(r => r.category === 'EXPENSE');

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
            <h1 className="text-lg font-semibold text-gray-900">Kar/Zarar Raporu</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Gelir ve gider kalemlerin görüntüleyin ve analiz edin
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
              disabled={reports.length === 0}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText className="w-4 h-4 mr-1" />
              PDF İndir
            </button>
            <button
              onClick={exportToCSV}
              disabled={reports.length === 0}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 mr-1" />
              CSV İndir
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Gelir</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalRevenue())}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Gider</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalExpense())}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Net Kar</p>
          <p className="text-xl font-semibold text-gray-900">{formatCurrency(getNetProfit())}</p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Kar Marjı</p>
          <p className="text-xl font-semibold text-gray-900">%{Math.round(getProfitMargin())}</p>
        </div>
      </div>

      {/* Date Filter */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Başlangıç Tarihi *</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Bitiş Tarihi *</label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600 mb-3" />
          <p className="text-sm text-gray-600">Rapor yükleniyor...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded border p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Section */}
          <div className="bg-white rounded border">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">Gelirler</h2>
            </div>
            <div className="p-4">
              {revenueItems.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">Gelir kaydı bulunamadı</p>
              ) : (
                <div className="space-y-3">
                  {revenueItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">
                          {item.categoryName}
                          {item.subCategoryName && <span className="text-gray-500"> / {item.subCategoryName}</span>}
                        </p>
                        {item.accountName && (
                          <p className="text-xs text-gray-600 mt-1">
                            {item.accountCode} - {item.accountName}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm font-bold text-gray-900">
                          {formatCurrency(item.amount, item.currencyCode)}
                        </p>
                        {item.percentage !== undefined && (
                          <p className="text-xs text-gray-500 mt-1">
                            %{item.percentage.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-semibold text-gray-900">Toplam Gelir:</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(getTotalRevenue())}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Expense Section */}
          <div className="bg-white rounded border">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">Giderler</h2>
            </div>
            <div className="p-4">
              {expenseItems.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">Gider kaydı bulunamadı</p>
              ) : (
                <div className="space-y-3">
                  {expenseItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">
                          {item.categoryName}
                          {item.subCategoryName && <span className="text-gray-500"> / {item.subCategoryName}</span>}
                        </p>
                        {item.accountName && (
                          <p className="text-xs text-gray-600 mt-1">
                            {item.accountCode} - {item.accountName}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm font-bold text-gray-900">
                          {formatCurrency(item.amount, item.currencyCode)}
                        </p>
                        {item.percentage !== undefined && (
                          <p className="text-xs text-gray-500 mt-1">
                            %{item.percentage.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-semibold text-gray-900">Toplam Gider:</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(getTotalExpense())}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      {reports.length > 0 && (
        <div className="bg-white rounded border p-4 mt-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Özet</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Toplam Gelir:</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(getTotalRevenue())}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Toplam Gider:</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(getTotalExpense())}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 px-4 rounded-lg bg-gray-50">
              <span className="text-lg font-semibold text-gray-900">Net Kar:</span>
              <span className="text-xl font-bold text-gray-900">{formatCurrency(getNetProfit())}</span>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default ProfitLossReportPage;























