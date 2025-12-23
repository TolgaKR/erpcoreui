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
import { StockQuantityReportDto } from '../../types/stockQuantityReport';
import { ReportService } from '../../services/reportService';
import { useAuth } from '../../context';

const StockQuantityReportPage = () => {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<StockQuantityReportDto[]>([]);
  const [filteredReports, setFilteredReports] = useState<StockQuantityReportDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info', message: string } | null>(null);
  
  // Filtreler
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStockId, setSelectedStockId] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  const companyId = user?.companyId || '';

  const showNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchReport = useCallback(async () => {
    if (!companyId) {
      showNotification('error', 'Şirket bilgisi bulunamadı.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await ReportService.getStockQuantityReport(companyId);
      
      if (!data || !Array.isArray(data) || data.length === 0) {
        setReports([]);
        showNotification('info', 'Rapor yüklendi ancak kayıt bulunamadı.');
        return;
      }
      
      const firstItem = data[0];
      
      // Response formatını kontrol et ve normalize et
      const normalizedData: StockQuantityReportDto[] = [];
      
      // Eğer backend zaten gruplandırılmış veri gönderiyorsa
      if (firstItem && (firstItem.totalIn !== undefined || firstItem.totalInQuantity !== undefined || firstItem.inQuantity !== undefined)) {
        // Gruplandırılmış format
        normalizedData.push(...data.map((item: any) => {
          const totalIn = parseFloat(item.totalIn || item.totalInQuantity || item.inQuantity || item.in || '0');
          const totalOut = parseFloat(item.totalOut || item.totalOutQuantity || item.outQuantity || item.out || '0');
          
          return {
            itemId: item.itemId || item.stockId || item.id || item.stockCardId || '',
            itemCode: item.itemCode || item.stockCode || item.code || item.stockCardCode || '',
            itemName: item.itemName || item.stockName || item.name || item.stockCardName || '',
            totalIn: isNaN(totalIn) ? 0 : totalIn,
            totalOut: isNaN(totalOut) ? 0 : totalOut,
            netQuantity: parseFloat(item.netQuantity || item.net || item.quantity || (totalIn - totalOut).toString()) || (totalIn - totalOut)
          };
        }));
      } else {
        // Ham transaction verisi geliyorsa - gruplandır
        const stockMap = new Map<string, {
          itemId: string;
          itemCode: string;
          itemName: string;
          totalIn: number;
          totalOut: number;
        }>();
        
        data.forEach((item: any) => {
          const stockId = item.itemId || item.stockId || item.stockCardId || item.itemTransactionId || '';
          const stockCode = item.itemCode || item.stockCode || item.code || '';
          const stockName = item.itemName || item.stockName || item.name || '';
          const direction = item.direction || item.movementType || item.type || '';
          const quantity = parseFloat(item.quantity || item.amount || '0') || 0;
          
          if (!stockId) return;
          
          if (!stockMap.has(stockId)) {
            stockMap.set(stockId, {
              itemId: stockId,
              itemCode: stockCode,
              itemName: stockName,
              totalIn: 0,
              totalOut: 0
            });
          }
          
          const stock = stockMap.get(stockId)!;
          if (direction === 'IN' || direction === 'GİRİŞ' || direction === 'ENTRY') {
            stock.totalIn += quantity;
          } else if (direction === 'OUT' || direction === 'ÇIKIŞ' || direction === 'EXIT') {
            stock.totalOut += quantity;
          }
        });
        
        normalizedData.push(...Array.from(stockMap.values()).map(stock => ({
          ...stock,
          netQuantity: stock.totalIn - stock.totalOut
        })));
      }
      
      setReports(normalizedData);
      showNotification('success', `Rapor başarıyla yüklendi. ${normalizedData.length} kayıt bulundu.`);
    } catch (error: any) {
      showNotification('error', error.response?.data?.message || 'Rapor yüklenirken bir hata oluştu.');
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    let filtered = [...reports];

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.itemName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.itemCode?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Stok filtresi
    if (selectedStockId) {
      filtered = filtered.filter(r => r.itemId === selectedStockId);
    }

    setFilteredReports(filtered);
    setCurrentPage(1);
  }, [reports, searchTerm, selectedStockId]);

  const handleRefresh = () => {
    fetchReport();
  };

  const exportToPDF = () => {
    // TODO: PDF export implementation will be added.
  };

  const exportToCSV = () => {
    const headers = ['Stok Kodu', 'Stok Adı', 'Toplam Giriş', 'Toplam Çıkış', 'Net Miktar'];
    const rows = filteredReports.map(r => [
      r.itemCode || '',
      r.itemName || '',
      r.totalIn.toString(),
      r.totalOut.toString(),
      r.netQuantity.toString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `miktarsal-finansal-stok-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const getTotalStockQuantity = () => {
    return filteredReports.reduce((sum, r) => {
      const value = typeof r.netQuantity === 'string' ? parseFloat(r.netQuantity) : (r.netQuantity || 0);
      return sum + (isNaN(value) ? 0 : value);
    }, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2, maximumFractionDigits: 2 })
      .format(amount || 0);
  };

  const formatNumber = (num: number | string | null | undefined) => {
    if (num === null || num === undefined || num === '') {
      return '0';
    }
    
    const numValue = typeof num === 'string' ? parseFloat(num) : num;
    
    if (isNaN(numValue)) {
      return '0';
    }
    
    return numValue.toLocaleString('tr-TR', { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 2 
    });
  };

  const getTotalIn = () => {
    return filteredReports.reduce((sum, r) => {
      const value = typeof r.totalIn === 'string' ? parseFloat(r.totalIn) : (r.totalIn || 0);
      return sum + (isNaN(value) ? 0 : value);
    }, 0);
  };

  const getTotalOut = () => {
    return filteredReports.reduce((sum, r) => {
      const value = typeof r.totalOut === 'string' ? parseFloat(r.totalOut) : (r.totalOut || 0);
      return sum + (isNaN(value) ? 0 : value);
    }, 0);
  };

  const getTotalNetQuantity = () => {
    return filteredReports.reduce((sum, r) => {
      const value = typeof r.netQuantity === 'string' ? parseFloat(r.netQuantity) : (r.netQuantity || 0);
      return sum + (isNaN(value) ? 0 : value);
    }, 0);
  };

  const getUniqueStocks = () => {
    const unique = new Map<string, { id: string; code: string; name: string }>();
    reports.forEach(r => {
      if (r.itemId && !unique.has(r.itemId)) {
        unique.set(r.itemId, { id: r.itemId, code: r.itemCode || '', name: r.itemName || '' });
      }
    });
    return Array.from(unique.values()).sort((a, b) => (a.code || '').localeCompare(b.code || ''));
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
          notification.type === 'success'
            ? 'bg-green-50 text-green-800 border border-green-200'
            : notification.type === 'info'
            ? 'bg-slate-50 text-slate-800 border border-slate-200'
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Miktarsal ve Finansal Stok Durum Raporu</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Stok miktarlarını görüntüleyin ve analiz edin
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Stok Adet Miktarı</p>
          <p className="text-xl font-semibold text-gray-900">
            {formatNumber(getTotalStockQuantity())}
          </p>
        </div>
        <div className="bg-white rounded border p-3 flex flex-col items-start">
          <p className="text-xs text-gray-500">Toplam Stok Değeri</p>
          <p className="text-xl font-semibold text-gray-900">
            {formatCurrency(0)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Stok kodu veya adı ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>

          <select
            value={selectedStockId}
            onChange={(e) => setSelectedStockId(e.target.value)}
            className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
          >
            <option value="">Tüm Stoklar</option>
            {getUniqueStocks().map((s) => (
              <option key={s.id} value={s.id}>
                {s.code ? `${s.code} - ${s.name}` : s.name}
              </option>
            ))}
          </select>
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
            Raporu görüntülemek için "Raporu Yükle" butonuna tıklayın.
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
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Toplam Giriş</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Toplam Çıkış</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Net Miktar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedData.map((report, index) => {
                    const totalIn = typeof report.totalIn === 'string' ? parseFloat(report.totalIn) : (report.totalIn || 0);
                    const totalOut = typeof report.totalOut === 'string' ? parseFloat(report.totalOut) : (report.totalOut || 0);
                    const netQuantity = typeof report.netQuantity === 'string' ? parseFloat(report.netQuantity) : (report.netQuantity || 0);
                    
                    return (
                      <tr key={`${report.itemId}-${index}`} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-900 font-medium">
                          {report.itemCode || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-900">
                          {report.itemName || '-'}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 font-semibold">
                          {formatNumber(totalIn)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 font-semibold">
                          {formatNumber(totalOut)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-gray-900">
                          {formatNumber(netQuantity)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {filteredReports.length > 0 && (
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={2} className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                        Toplam:
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                        {formatNumber(getTotalIn())}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                        {formatNumber(getTotalOut())}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                        {formatNumber(getTotalNetQuantity())}
                      </td>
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

export default StockQuantityReportPage;





























