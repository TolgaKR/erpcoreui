import React, { useState } from 'react';
import { X, Clock, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { startShift, endShift } from '../../services/posShiftService';
import { PosShiftRequestDto, PosShiftResponseDto } from '../../types/posShift';
import { useAuth } from '../../context';

interface PosShiftModalProps {
  terminalId: string;
  terminalName: string;
  activeShift: PosShiftResponseDto | null;
  onClose: (shiftStarted?: boolean) => void;
}

const PosShiftModal: React.FC<PosShiftModalProps> = ({ 
  terminalId, 
  terminalName, 
  activeShift, 
  onClose 
}) => {
  const [cashAmount, setCashAmount] = useState<string>('0');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  const { user } = useAuth();
  const isClosingShift = !!(activeShift && activeShift.shiftId);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(cashAmount);
    if (isNaN(amount) || amount < 0) {
      showNotification('error', 'Geçerli bir tutar giriniz');
      return;
    }

    if (!user?.id) {
      showNotification('error', 'Kullanıcı bilgisi bulunamadı');
      return;
    }

    setIsLoading(true);

    try {
      const request: PosShiftRequestDto = {
        terminalId,
        userId: user.id,
        cashAmount: amount,
      };

      const result = isClosingShift && activeShift
        ? await endShift(activeShift.shiftId!, request, user.companyId, user.id)
        : await startShift(request, user.companyId, user.id);

      if (result.ok) {
        showNotification('success', isClosingShift ? 'Vardiya kapatıldı' : 'Vardiya başlatıldı');
        setTimeout(() => onClose(true), 1000);
      } else {
        showNotification('error', result.message || 'İşlem başarısız');
      }
    } catch (error) {
      console.error('Vardiya işlem hatası:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000]"
        onClick={() => onClose(false)}
      />

      {/* Sidebar Modal */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[500px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] overflow-y-auto">
        {/* Header - Sticky */}
        <div className={`sticky top-0 border-b px-6 py-4 flex items-center justify-between z-10 ${
          isClosingShift ? 'bg-amber-50' : 'bg-green-50'
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isClosingShift ? 'bg-amber-100' : 'bg-green-100'}`}>
              <Clock className={`w-5 h-5 ${isClosingShift ? 'text-amber-600' : 'text-green-600'}`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {isClosingShift ? 'Vardiya Kapat' : 'Vardiya Başlat'}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {terminalName}
              </p>
            </div>
          </div>
          <button
            onClick={() => onClose(false)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mx-6 mt-4 p-3 rounded-lg border ${
            notification.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              {notification.message}
            </div>
          </div>
        )}

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Terminal Bilgisi */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs text-gray-600 mb-1">Terminal</p>
            <p className="text-sm font-semibold text-gray-900">{terminalName}</p>
            {isClosingShift && activeShift && (
              <>
                <p className="text-xs text-gray-600 mt-3">Başlangıç Saati</p>
                <p className="text-sm text-gray-800">
                  {activeShift.startTime ? new Date(activeShift.startTime).toLocaleString('tr-TR') : '-'}
                </p>
                <p className="text-xs text-gray-600 mt-3">Açılış Kasası</p>
                <p className="text-sm font-semibold text-gray-900">
                  {activeShift.openingCash?.toFixed(2) || '0.00'} TL
                </p>
              </>
            )}
          </div>

          {/* Bilgilendirme */}
          <div className={`rounded-lg p-4 border ${
            isClosingShift ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-start space-x-2">
              <AlertCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                isClosingShift ? 'text-amber-600' : 'text-blue-600'
              }`} />
              <div className={`text-xs ${isClosingShift ? 'text-amber-800' : 'text-blue-800'}`}>
                {isClosingShift ? (
                  <p>
                    <strong>Vardiya Kapanışı:</strong> Kasadaki mevcut parayı sayıp giriniz. 
                    Sistem açılış ve satışlarla karşılaştırarak açık/fazla hesaplayacaktır.
                  </p>
                ) : (
                  <p>
                    <strong>Vardiya Açılışı:</strong> Kasada bulunan başlangıç parasını giriniz. 
                    Bu tutar gün sonu kontrolünde referans olarak kullanılacaktır.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Kasa Miktarı */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isClosingShift ? 'Kapanış Kasası (TL)' : 'Açılış Kasası (TL)'} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                step="0.01"
                min="0"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                placeholder="0.00"
                className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                autoFocus
              />
            </div>
          </div>

          {/* Footer - Sticky */}
          <div className="sticky bottom-0 bg-white border-t -mx-6 -mb-6 px-6 py-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={`flex items-center px-4 py-2 text-sm font-medium text-white border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                isClosingShift 
                  ? 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500' 
                  : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  İşleniyor...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {isClosingShift ? 'Vardiyayı Kapat' : 'Vardiyayı Başlat'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default PosShiftModal;
