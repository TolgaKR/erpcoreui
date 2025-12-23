import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, AlertCircle, CheckCircle, FileText
} from 'lucide-react';
import PromissoryNoteOutModal from '../../modals/promissoryNoteOut/PromissoryNoteOutModal';
import { PromissoryNoteOutRequestDto, PromissoryNoteOutResponseDto } from '../../types/promissoryNoteOut';
import { PromissoryNoteOutService } from '../../services/promissoryNoteOutService';
import { AccountService } from '../../services/accountService';
import { CurrencyService } from '../../services/currencyService';
import { BusinessCenterService } from '../../services/businessCenterService';
import { useAuth } from '../../context';
import { BusinessCenterResponseDto } from '../../types/businessCenter';
import { DocumentStatusBadge } from '../../components/common/DocumentStatusBadge';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';

interface FormErrors {
  [key: string]: string;
}

const PromissoryNoteOutPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  
  const [promissoryNoteOuts, setPromissoryNoteOuts] = useState<PromissoryNoteOutResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [filteredPromissoryNoteOuts, setFilteredPromissoryNoteOuts] = useState<PromissoryNoteOutResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromissoryNoteOut, setEditingPromissoryNoteOut] = useState<PromissoryNoteOutResponseDto | null>(null);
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

  const fetchPromissoryNoteOuts = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await PromissoryNoteOutService.getPromissoryNoteOutsByCompanyId(companyId);
      setPromissoryNoteOuts(data);
    } catch (error) {
      console.error('Error fetching promissory note outs:', error);
      showNotification('error', 'Senet çıkışları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  const fetchAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      showNotification('error', 'Cari kartlar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchCurrencies = useCallback(async () => {
    try {
      const data = await CurrencyService.getAllCurrencies();
      setCurrencies(data);
    } catch (error) {
      console.error('Error fetching currencies:', error);
      showNotification('error', 'Para birimleri yüklenirken bir hata oluştu.');
    }
  }, [showNotification]);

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
    fetchPromissoryNoteOuts();
    fetchAccounts();
    fetchCurrencies();
    fetchBusinessCenters();
  }, [fetchPromissoryNoteOuts, fetchAccounts, fetchCurrencies, fetchBusinessCenters]);

  useEffect(() => {
    const filtered = promissoryNoteOuts.filter(promissoryNoteOut => {
      const matchesSearch = !searchTerm ||
        promissoryNoteOut.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (promissoryNoteOut.lines && promissoryNoteOut.lines.some(line => 
          line.targetName?.toLowerCase().includes(searchTerm.toLowerCase())
        ));
      
      return matchesSearch;
    });
    setFilteredPromissoryNoteOuts(filtered);
    setCurrentPage(1);
  }, [searchTerm, promissoryNoteOuts]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredPromissoryNoteOuts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredPromissoryNoteOuts.length / ITEMS_PER_PAGE);

  const handleSubmit = async (formData: PromissoryNoteOutRequestDto) => {
    setIsLoading(true);

    try {
      if (editingPromissoryNoteOut) {
        await PromissoryNoteOutService.updatePromissoryNoteOut(editingPromissoryNoteOut.promissoryNoteOutId, formData);
        showNotification('success', 'Senet çıkışı başarıyla güncellendi!');
      } else {
        await PromissoryNoteOutService.createPromissoryNoteOut(formData);
        showNotification('success', 'Senet çıkışı başarıyla oluşturuldu!');
      }
      resetForm();
      await fetchPromissoryNoteOuts();
    } catch (error: unknown) {
      console.error('Error submitting promissory note out:', error);
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

      const err = asRecord(error);
      const response = asRecord(err?.response);
      const dataRec = asRecord(response?.data);

      const message =
        asString(dataRec?.message) ||
        asString(err?.message) ||
        'Senet çıkışı kaydedilirken bir hata oluştu.';

      showNotification('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (promissoryNoteOut: PromissoryNoteOutResponseDto) => {
    try {
      const detailedPromissoryNoteOut = await PromissoryNoteOutService.getPromissoryNoteOutById(promissoryNoteOut.promissoryNoteOutId);
      setEditingPromissoryNoteOut(detailedPromissoryNoteOut);
      setIsModalOpen(true);
      setFormErrors({});
    } catch (error) {
      console.error('Error fetching promissory note out details:', error);
      showNotification('error', 'Senet çıkışı detayları yüklenirken bir hata oluştu.');
    }
  };

  const handleDelete = async (promissoryNoteOutId: string) => {
    if (!window.confirm('Bu senet çıkışını silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await PromissoryNoteOutService.deletePromissoryNoteOut(promissoryNoteOutId);
      showNotification('success', 'Senet çıkışı başarıyla silindi!');
      fetchPromissoryNoteOuts();
    } catch (error) {
      console.error('Error deleting promissory note out:', error);
      showNotification('error', 'Senet çıkışı silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingPromissoryNoteOut(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  if (authLoading) {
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

  const getTotalAmount = (list: PromissoryNoteOutResponseDto[]) =>
    list.reduce((sum, promissoryNoteOut) => sum + (promissoryNoteOut.totalAmount || 0), 0);

  const filteredTotalAmount = getTotalAmount(filteredPromissoryNoteOuts);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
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

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Senet Çıkışları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Müşterilere verilen senetleri görüntüleyin ve yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingPromissoryNoteOut(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Senet Çıkışı
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Senet</p>
            <p className="text-xl font-semibold text-gray-900">{promissoryNoteOuts.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Tutar</p>
            <p className="text-xl font-semibold text-gray-900">{filteredTotalAmount.toFixed(2)} ₺</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Filtrelenen</p>
            <p className="text-xl font-semibold text-gray-900">{filteredPromissoryNoteOuts.length}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Belge no, cari ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : filteredPromissoryNoteOuts.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Senet Çıkışı Bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm ? 'Arama kriterlerinize uygun senet çıkışı bulunamadı.' : 'Henüz hiç senet çıkışı eklenmemiş.'}
            </p>
            <button
              onClick={() => {
                setEditingPromissoryNoteOut(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Seneti Oluştur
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
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Toplam Tutar</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Para Birimi</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kalem Sayısı</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((promissoryNoteOut) => (
                    <tr key={promissoryNoteOut.promissoryNoteOutId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {promissoryNoteOut.documentNo || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promissoryNoteOut.date ? new Date(promissoryNoteOut.date).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DocumentStatusBadge status={(promissoryNoteOut as { status?: string }).status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(promissoryNoteOut.totalAmount || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promissoryNoteOut.currencyCode || '₺'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promissoryNoteOut.lines && promissoryNoteOut.lines.length > 0 ? `${promissoryNoteOut.lines.length} kalem` : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(promissoryNoteOut)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(promissoryNoteOut.promissoryNoteOutId)}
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
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, filteredPromissoryNoteOuts.length)}</span> arası,
                toplam <span className="font-medium">{filteredPromissoryNoteOuts.length}</span> kayıt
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
        <PromissoryNoteOutModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingPromissoryNoteOut}
          loading={isLoading}
          errors={formErrors}
          accounts={accounts}
          currencies={currencies}
          businessCenters={businessCenters}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default PromissoryNoteOutPage;
