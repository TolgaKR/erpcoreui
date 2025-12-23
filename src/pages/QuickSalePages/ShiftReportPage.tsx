import React, { useState, useCallback, useEffect } from 'react';
import { 
  FileText,
  Clock,
  DollarSign,
  TrendingUp,
  AlertCircle,
  ShoppingCart,
  Printer,
  CheckCircle,
} from 'lucide-react';
import { PosShiftResponseDto } from '../../types/posShift';
import { useAuth } from '../../context';
import { getShiftReports } from '../../services/posShiftService';
import { AccountTransactionService } from '../../services/accountTransactionService';
import { DocumentType } from '../../types/accountTransaction';

interface ShiftWithSales extends PosShiftResponseDto {
  totalSales?: number;
  salesCount?: number;
  computedCashDifference?: number;
}

const ShiftReportPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [shifts, setShifts] = useState<ShiftWithSales[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  const { user } = useAuth();

  const asRecord = (value: unknown): Record<string, unknown> =>
    value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

  const asString = (value: unknown): string | undefined =>
    typeof value === 'string' ? value : undefined;

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchShiftReports = useCallback(async () => {
    if (!user?.companyId) {
      showNotification('error', 'Şirket bilgisi bulunamadı');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await getShiftReports(user.companyId, selectedDate);

      if (result.ok && result.data) {
        const dayStart = `${selectedDate}T00:00:00`;
        const dayEnd = `${selectedDate}T23:59:59`;

        let salesInvoices: Awaited<ReturnType<typeof AccountTransactionService.getAccountTransactionsByDateRange>> = [];
        try {
          const allInvoices = await AccountTransactionService.getAccountTransactionsByDateRange(
            user.companyId,
            dayStart,
            dayEnd
          );
          salesInvoices = allInvoices.filter((inv) => inv.documentType === DocumentType.SALES_INVOICE);
        } catch {
          // Satış faturaları çekilemese bile vardiya listesini gösterelim.
          salesInvoices = [];
        }

        const getInvoiceTime = (inv: { creationDate?: string; createdDate?: string; date?: string }) =>
          inv.creationDate || inv.createdDate || inv.date || '';

        const toMs = (dt: string) => {
          const ms = new Date(dt).getTime();
          return Number.isFinite(ms) ? ms : NaN;
        };

        const shiftsWithSales: ShiftWithSales[] = result.data.map((shift) => {
          const shiftStart = shift.startTime || dayStart;
          const shiftEnd = shift.endTime || dayEnd;

          const startMs = toMs(shiftStart);
          const endMs = toMs(shiftEnd);

          const terminalHint = shift.terminalName ? `Hızlı Satış - ${shift.terminalName}` : undefined;

          const shiftInvoices = salesInvoices.filter((inv) => {
            // Terminal bazlı filtre (description üzerinden)
            if (terminalHint && inv.description && !inv.description.includes(terminalHint)) return false;

            // Vardiya zaman aralığı filtresi (varsa)
            if (Number.isFinite(startMs) && Number.isFinite(endMs)) {
              const invMs = toMs(getInvoiceTime(inv));
              if (Number.isFinite(invMs) && (invMs < startMs || invMs > endMs)) return false;
            }

            return true;
          });

          const totalSales = shiftInvoices.reduce((sum, inv) => sum + (inv.totalPrice || 0), 0);

          const computedCashDifference =
            shift.status === 'CLOSED' && typeof shift.closingCash === 'number'
              ? (shift.openingCash || 0) + totalSales - shift.closingCash
              : shift.cashDifference;

          return {
            ...shift,
            totalSales,
            salesCount: shiftInvoices.length,
            computedCashDifference,
          };
        });

        setShifts(shiftsWithSales);

        if (shiftsWithSales.length === 0) showNotification('error', 'Bu tarih için vardiya kaydı bulunamadı');
        else showNotification('success', `${shiftsWithSales.length} vardiya bulundu`);
      } else {
        const message = asString(asRecord(result).message) || 'Vardiya raporları yüklenemedi';
        showNotification('error', message);
        setShifts([]);
      }
    } catch (error: unknown) {
      let errorMessage = 'Vardiya raporları yüklenirken hata oluştu';
      const err = asRecord(error);
      errorMessage = asString(err.message) || errorMessage;
      
      showNotification('error', errorMessage);
      setShifts([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate, user?.companyId, showNotification]);

  const handlePrint = () => {
    window.print();
  };

  // Sayfa yüklendiğinde otomatik getir
  useEffect(() => {
    fetchShiftReports();
  }, [fetchShiftReports]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${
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
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <FileText className="w-6 h-6 text-slate-700" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Z Raporu (Vardiya Raporları)</h1>
                <p className="text-sm text-gray-600 mt-0.5">Vardiya bazlı satış ve kasa raporları</p>
              </div>
            </div>
            <button
              onClick={handlePrint}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Printer className="w-4 h-4 mr-2" />
              Yazdır
            </button>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tarih Seçin</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
              />
            </div>
            <button
              onClick={fetchShiftReports}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 border border-transparent rounded-lg hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 disabled:opacity-50 transition-colors"
            >
              {isLoading ? 'Yükleniyor...' : 'Raporları Getir'}
            </button>
          </div>
        </div>

        {/* Report Cards */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
            <p className="text-gray-500 mt-4">Raporlar yükleniyor...</p>
          </div>
        ) : shifts.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Bu tarih için vardiya kaydı bulunamadı</p>
            <p className="text-sm text-gray-500">Farklı bir tarih seçerek tekrar deneyin</p>
          </div>
        ) : (
          <div className="space-y-4">
            {shifts.map((shift) => (
              <div key={shift.shiftId} className="bg-white rounded border p-4">
                {/* Shift Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{shift.terminalName}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{shift.userName}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {shift.status === 'CLOSED' ? 'Kapalı' : 'Açık'}
                  </span>
                </div>

                {/* Shift Details */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <div className="flex items-center text-xs text-gray-600 mb-1">
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      Başlangıç
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {shift.startTime ? new Date(shift.startTime).toLocaleString('tr-TR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      }) : '-'}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center text-xs text-gray-600 mb-1">
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      Bitiş
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {shift.endTime ? new Date(shift.endTime).toLocaleString('tr-TR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      }) : '-'}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center text-xs text-gray-600 mb-1">
                      <DollarSign className="w-3.5 h-3.5 mr-1" />
                      Açılış Kasası
                    </div>
                    <p className="text-sm font-semibold text-gray-900">
                      {shift.openingCash?.toFixed(2) || '0.00'} TL
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center text-xs text-gray-600 mb-1">
                      <DollarSign className="w-3.5 h-3.5 mr-1" />
                      Kapanış Kasası
                    </div>
                    <p className="text-sm font-semibold text-gray-900">
                      {shift.closingCash ? shift.closingCash.toFixed(2) : '-'} TL
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center text-xs text-gray-600 mb-1">
                      <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                      Toplam Satış
                    </div>
                    <p className="text-sm font-semibold text-gray-900">
                      {shift.totalSales?.toFixed(2) || '0.00'} TL
                    </p>
                    <p className="text-xs text-gray-500">
                      ({shift.salesCount || 0} adet)
                    </p>
                  </div>
                </div>

                {/* Fark Göstergesi */}
                {shift.status === 'CLOSED' && shift.computedCashDifference !== undefined && (
                  <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2 text-slate-600" />
                        <span className="text-sm font-medium text-gray-700">Kasa Farkı</span>
                      </div>
                      <span className="text-sm font-bold text-gray-900">
                        {shift.computedCashDifference > 0 ? '+' : ''}{shift.computedCashDifference.toFixed(2)} TL
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {shift.computedCashDifference === 0 && 'Kasa dengede'}
                      {shift.computedCashDifference > 0 && 'Kasada fazla para var'}
                      {shift.computedCashDifference < 0 && 'Kasada eksik para var'}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShiftReportPage;









