import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, AlertCircle, CheckCircle, FileText
} from 'lucide-react';
import PromissoryNoteInModal from '../../modals/promissoryNoteIn/PromissoryNoteInModal';
import { PromissoryNoteInRequestDto, PromissoryNoteInResponseDto } from '../../types/promissoryNoteIn';
import { PromissoryNoteInService } from '../../services/promissoryNoteInService';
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

const PromissoryNoteInPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  
  const [promissoryNoteIns, setPromissoryNoteIns] = useState<PromissoryNoteInResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [filteredPromissoryNoteIns, setFilteredPromissoryNoteIns] = useState<PromissoryNoteInResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromissoryNoteIn, setEditingPromissoryNoteIn] = useState<PromissoryNoteInResponseDto | null>(null);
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

  const fetchPromissoryNoteIns = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await PromissoryNoteInService.getPromissoryNoteInsByCompanyId(companyId);
      setPromissoryNoteIns(data);
    } catch (error) {
      console.error('Error fetching promissory note ins:', error);
      showNotification('error', 'Senet girişleri yüklenirken bir hata oluştu.');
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
    fetchPromissoryNoteIns();
    fetchAccounts();
    fetchCurrencies();
    fetchBusinessCenters();
  }, [fetchPromissoryNoteIns, fetchAccounts, fetchCurrencies, fetchBusinessCenters]);

  useEffect(() => {
    const filtered = promissoryNoteIns.filter(promissoryNoteIn => {
      const matchesSearch = !searchTerm ||
        promissoryNoteIn.documentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (promissoryNoteIn.lines && promissoryNoteIn.lines.some(line => 
          line.targetName?.toLowerCase().includes(searchTerm.toLowerCase())
        ));
      
      return matchesSearch;
    });
    setFilteredPromissoryNoteIns(filtered);
    setCurrentPage(1);
  }, [searchTerm, promissoryNoteIns]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredPromissoryNoteIns.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredPromissoryNoteIns.length / ITEMS_PER_PAGE);

  const handleSubmit = async (formData: PromissoryNoteInRequestDto) => {
    setIsLoading(true);

    try {
      if (editingPromissoryNoteIn) {
        await PromissoryNoteInService.updatePromissoryNoteIn(editingPromissoryNoteIn.promissoryNoteInId, formData);
        showNotification('success', 'Senet girişi başarıyla güncellendi!');
      } else {
        await PromissoryNoteInService.createPromissoryNoteIn(formData);
        showNotification('success', 'Senet girişi başarıyla oluşturuldu!');
      }
      resetForm();
      await fetchPromissoryNoteIns();
    } catch (error: unknown) {
      console.error('Error submitting promissory note in:', error);
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

      const err = asRecord(error);
      const response = asRecord(err?.response);
      const dataRec = asRecord(response?.data);

      const message =
        asString(dataRec?.message) ||
        asString(err?.message) ||
        'Senet girişi kaydedilirken bir hata oluştu.';

      showNotification('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (promissoryNoteIn: PromissoryNoteInResponseDto) => {
    try {
      const detailedPromissoryNoteIn = await PromissoryNoteInService.getPromissoryNoteInById(promissoryNoteIn.promissoryNoteInId);
      setEditingPromissoryNoteIn(detailedPromissoryNoteIn);
      setIsModalOpen(true);
      setFormErrors({});
    } catch (error) {
      console.error('Error fetching promissory note in details:', error);
      showNotification('error', 'Senet girişi detayları yüklenirken bir hata oluştu.');
    }
  };

  const handleDelete = async (promissoryNoteInId: string) => {
    if (!window.confirm('Bu senet girişini silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await PromissoryNoteInService.deletePromissoryNoteIn(promissoryNoteInId);
      showNotification('success', 'Senet girişi başarıyla silindi!');
      fetchPromissoryNoteIns();
    } catch (error) {
      console.error('Error deleting promissory note in:', error);
      showNotification('error', 'Senet girişi silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingPromissoryNoteIn(null);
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

  const getTotalAmount = (list: PromissoryNoteInResponseDto[]) =>
    list.reduce((sum, promissoryNoteIn) => sum + (promissoryNoteIn.totalAmount || 0), 0);

  const filteredTotalAmount = getTotalAmount(filteredPromissoryNoteIns);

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
              <h1 className="text-lg font-semibold text-gray-900">Senet Girişleri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Müşterilerden alınan senetleri görüntüleyin ve yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingPromissoryNoteIn(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Senet Girişi
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Senet</p>
            <p className="text-xl font-semibold text-gray-900">{promissoryNoteIns.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Tutar</p>
            <p className="text-xl font-semibold text-gray-900">{filteredTotalAmount.toFixed(2)} ₺</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Filtrelenen</p>
            <p className="text-xl font-semibold text-gray-900">{filteredPromissoryNoteIns.length}</p>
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
        ) : filteredPromissoryNoteIns.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Senet Girişi Bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm ? 'Arama kriterlerinize uygun senet girişi bulunamadı.' : 'Henüz hiç senet girişi eklenmemiş.'}
            </p>
            <button
              onClick={() => {
                setEditingPromissoryNoteIn(null);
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
                  {currentItems.map((promissoryNoteIn) => (
                    <tr key={promissoryNoteIn.promissoryNoteInId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {promissoryNoteIn.documentNo || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promissoryNoteIn.date ? new Date(promissoryNoteIn.date).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DocumentStatusBadge status={(promissoryNoteIn as { status?: string }).status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(promissoryNoteIn.totalAmount || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promissoryNoteIn.currencyCode || '₺'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promissoryNoteIn.lines && promissoryNoteIn.lines.length > 0 ? `${promissoryNoteIn.lines.length} kalem` : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(promissoryNoteIn)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(promissoryNoteIn.promissoryNoteInId)}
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
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, filteredPromissoryNoteIns.length)}</span> arası,
                toplam <span className="font-medium">{filteredPromissoryNoteIns.length}</span> kayıt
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
        <PromissoryNoteInModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingPromissoryNoteIn}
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

export default PromissoryNoteInPage;
