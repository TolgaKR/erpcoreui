import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, AlertCircle, CheckCircle, FileText
} from 'lucide-react';
import CreditMemoModal from '../../modals/creditMemo/CreditMemoModal';
import { CreditMemoRequestDto, CreditMemoResponseDto } from '../../types/creditMemo';
import { CurrencyResponseDto } from '../../types/currency';
import { AccountResponseDto } from '../../types/account';
import { CostCardResponseDto } from '../../types/cost';
import { CreditMemoService } from '../../services/creditMemoService';
import { CurrencyService } from '../../services/currencyService';
import { AccountService } from '../../services/accountService';
import { CostCardService } from '../../services/costCardService';
import { BusinessCenterService } from '../../services/businessCenterService';
import { useAuth } from '../../context';
import { BusinessCenterResponseDto } from '../../types/businessCenter';
import { DocumentStatusBadge } from '../../components/common/DocumentStatusBadge';

interface FormErrors {
  [key: string]: string;
}

const CreditMemoPage = () => {
  const { user, loading } = useAuth();
  const [memos, setMemos] = useState<CreditMemoResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [costCards, setCostCards] = useState<CostCardResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [filteredMemos, setFilteredMemos] = useState<CreditMemoResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMemo, setEditingMemo] = useState<CreditMemoResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 10;

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchMemos = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await CreditMemoService.getMemosByCompanyId(companyId);
      setMemos(data);
    } catch (error) {
      console.error('Error fetching credit memos:', error);
      showNotification('error', 'Alacak dekontları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  const fetchCurrencies = useCallback(async () => {
    try {
      const data = await CurrencyService.getAllCurrencies();
      setCurrencies(data);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  }, []);

  const fetchAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    }
  }, [companyId, branchId]);

  const fetchCostCards = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await CostCardService.getAllCostCardsByCompanyAndBranch(companyId, branchId);
      setCostCards(data);
    } catch (error) {
      console.error('Error fetching cost cards:', error);
    }
  }, [companyId, branchId]);

  const fetchBusinessCenters = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await BusinessCenterService.getAllBusinessCentersByCompany(companyId);
      setBusinessCenters(data.filter(bc => bc.businessCenterId));
    } catch (error) {
      console.error('Error fetching business centers:', error);
      showNotification('error', 'İş merkezleri yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    fetchMemos();
    fetchCurrencies();
    fetchAccounts();
    fetchCostCards();
    fetchBusinessCenters();
  }, [fetchMemos, fetchCurrencies, fetchAccounts, fetchCostCards, fetchBusinessCenters]);

  useEffect(() => {
    let filtered = [...memos];

    if (searchTerm) {
      filtered = filtered.filter(m =>
        m.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (startDate) {
      filtered = filtered.filter(m => new Date(m.date) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(m => new Date(m.date) <= new Date(endDate));
    }

    setFilteredMemos(filtered);
    setCurrentPage(1);
  }, [memos, searchTerm, startDate, endDate]);

  const handleOpenModal = (memo?: CreditMemoResponseDto) => {
    if (memo) {
      setEditingMemo(memo);
    } else {
      setEditingMemo(null);
    }
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMemo(null);
    setFormErrors({});
  };

  const handleSubmit = async (data: CreditMemoRequestDto) => {
    setIsLoading(true);
    try {
      if (editingMemo) {
        await CreditMemoService.updateMemo(editingMemo.memoId, data);
        showNotification('success', 'Alacak dekontu başarıyla güncellendi.');
      } else {
        await CreditMemoService.createMemo(data);
        showNotification('success', 'Alacak dekontu başarıyla oluşturuldu.');
      }
      await fetchMemos();
      handleCloseModal();
    } catch (error: unknown) {
      console.error('Error saving credit memo:', error);
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

      const err = asRecord(error);
      const response = asRecord(err?.response);
      const dataRec = asRecord(response?.data);

      const fieldErrors = dataRec?.errors;
      if (fieldErrors && typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
        setFormErrors(fieldErrors as FormErrors);
      }

      const message =
        asString(dataRec?.message) ||
        asString(err?.message) ||
        'Bir hata oluştu. Lütfen tekrar deneyin.';

      showNotification('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bu alacak dekontunu silmek istediğinizden emin misiniz?')) return;

    setIsLoading(true);
    try {
      await CreditMemoService.deleteMemo(id);
      showNotification('success', 'Alacak dekontu başarıyla silindi.');
      await fetchMemos();
    } catch (error: unknown) {
      console.error('Error deleting credit memo:', error);
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

      const err = asRecord(error);
      const response = asRecord(err?.response);
      const dataRec = asRecord(response?.data);

      const message =
        asString(dataRec?.message) ||
        asString(err?.message) ||
        'Silme işlemi başarısız oldu.';

      showNotification('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const getTotalAmount = (list: CreditMemoResponseDto[]) =>
    list.reduce((sum, m) => sum + (m.totalAmount || 0), 0);

  const paginatedData = filteredMemos.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredMemos.length / ITEMS_PER_PAGE);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
          <span className="ml-3 text-gray-600">Yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (!user || !companyId || !branchId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded border p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Yetkilendirme Hatası</h3>
          <p className="text-sm text-gray-600">
            Kullanıcı bilgileri alınamadı. Lütfen tekrar giriş yapın.
          </p>
        </div>
      </div>
    );
  }

  const filteredTotalAmount = getTotalAmount(filteredMemos);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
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

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Alacak Dekontları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Alacak dekontlarını görüntüleyin ve yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenModal()}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Alacak Dekontu
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Dekont</p>
            <p className="text-xl font-semibold text-gray-900">{memos.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Tutar</p>
            <p className="text-xl font-semibold text-gray-900">{filteredTotalAmount.toFixed(2)} ₺</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Filtrelenen</p>
            <p className="text-xl font-semibold text-gray-900">{filteredMemos.length}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 items-center">
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Dekont no, açıklama ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : paginatedData.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Alacak Dekontu Bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || startDate || endDate ? 'Arama kriterlerinize uygun alacak dekontu bulunamadı.' : 'Henüz hiç alacak dekontu eklenmemiş.'}
            </p>
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Alacak Dekontunu Oluştur
            </button>
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Belge No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Para Birimi</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Toplam</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Açıklama</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedData.map((memo) => (
                    <tr key={memo.memoId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {memo.documentNo || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {memo.date ? new Date(memo.date).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DocumentStatusBadge status={(memo as { status?: string }).status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm text-gray-900">
                          {memo.currencyCode || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(memo.totalAmount || 0).toFixed(2)} {memo.currencyCode || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 truncate max-w-xs">
                          {memo.description || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleOpenModal(memo)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(memo.memoId)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> - <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filteredMemos.length)}</span> arası,
                toplam <span className="font-medium">{filteredMemos.length}</span> kayıt
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-sm text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <CreditMemoModal
          open={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          initialData={editingMemo}
          loading={isLoading}
          errors={formErrors}
          currencies={currencies}
          accounts={accounts}
          costCards={costCards}
          businessCenters={businessCenters}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default CreditMemoPage;
