import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, AlertCircle, CheckCircle, FileText, Download
} from 'lucide-react';
import SalesProformaModal from '../../modals/accountTransaction/SalesProformaModal';
import { SalesProformaResponseDto, SalesProformaRequestDto } from '../../types/salesProforma';
import { SalesProformaService } from '../../services/salesProformaService';
import { AccountService } from '../../services/accountService';
import { CurrencyService } from '../../services/currencyService';
import { WarehouseService } from '../../services/warehouseService';
import { getAllStockCards } from '../../services/stockService';
import { getAllServiceCards, ServiceCardResponse } from '../../services/serviceService';
import { CostCardService } from '../../services/costCardService';
import { UnitService } from '../../services/unitService';
import { TaxService } from '../../services/taxService';
import { EmployeeService } from '../../services/employeeService';
import { useAuth } from '../../context';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';
import { WarehouseResponseDto } from '../../types/warehouse';
import { StockCardResponseDto } from '../../types/stock';
import { CostCardResponseDto } from '../../types/cost';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { EmployeeResponseDto } from '../../types/employee';
import { DocumentStatusBadge } from '../../components/common/DocumentStatusBadge';

interface FormErrors {
  [key: string]: string;
}

const SalesProformaPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  
  const [proformas, setProformas] = useState<SalesProformaResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [stocks, setStocks] = useState<StockCardResponseDto[]>([]);
  const [services, setServices] = useState<ServiceCardResponse[]>([]);
  const [costs, setCosts] = useState<CostCardResponseDto[]>([]);
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeResponseDto[]>([]);
  const [filteredProformas, setFilteredProformas] = useState<SalesProformaResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProforma, setEditingProforma] = useState<SalesProformaResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchProformas = useCallback(async () => {
    if (!companyId || !branchId) return;
    setIsLoading(true);
    try {
      const data = await SalesProformaService.getSalesProformasByCompany(companyId);
      setProformas(data);
    } catch (error) {
      console.error('Error fetching proformas:', error);
      showNotification('error', 'Proformaler yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId, showNotification]);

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

  const fetchTaxes = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await TaxService.getAllTaxesByCompany(companyId);
      setTaxes(data);
    } catch (error) {
      console.error('Error fetching taxes:', error);
      showNotification('error', 'KDV oranları yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  const fetchWarehouses = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await WarehouseService.getAllWarehousesByCompanyAndBranch(companyId, branchId);
      setWarehouses(data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      showNotification('error', 'Depolar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchStocks = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const response = await getAllStockCards(companyId, branchId);
      if (response.ok && response.data) {
        setStocks(response.data);
      }
    } catch (error) {
      console.error('Error fetching stocks:', error);
    }
  }, [companyId, branchId]);

  const fetchServices = useCallback(async () => {
    if (!companyId) return;
    try {
      const response = await getAllServiceCards(companyId);
      if (response.ok && response.data) {
        setServices(response.data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  }, [companyId]);

  const fetchCosts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await CostCardService.getAllCostCardsByCompanyAndBranch(companyId, branchId);
      setCosts(data);
    } catch (error) {
      console.error('Error fetching costs:', error);
    }
  }, [companyId, branchId]);

  const fetchUnits = useCallback(async () => {
    if (!companyId) return;
    try {
      const response = await UnitService.getAllUnits(companyId);
      if (response.ok && response.data) {
        setUnits(response.data);
      }
    } catch (error) {
      console.error('Error fetching units:', error);
    }
  }, [companyId]);

  const fetchEmployees = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await EmployeeService.getAllEmployeesByCompanyAndBranch(companyId, branchId);
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  }, [companyId, branchId]);

  useEffect(() => {
    fetchProformas();
    fetchAccounts();
    fetchCurrencies();
    fetchWarehouses();
    fetchStocks();
    fetchServices();
    fetchCosts();
    fetchUnits();
    fetchTaxes();
    fetchEmployees();
  }, [fetchProformas, fetchAccounts, fetchCurrencies, fetchWarehouses, fetchStocks, fetchServices, fetchCosts, fetchUnits, fetchTaxes, fetchEmployees]);

  useEffect(() => {
    const filtered = proformas.filter(proforma => {
      const matchesSearch = !searchTerm ||
        proforma.documentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        proforma.accountName?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus || proforma.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
    setFilteredProformas(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, proformas]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredProformas.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredProformas.length / ITEMS_PER_PAGE);

  const validateForm = (data: SalesProformaRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.documentNo) errors.documentNo = 'Belge No gereklidir.';
    if (!data.accountId) errors.accountId = 'Cari Kart gereklidir.';
    if (!data.currencyId) errors.currencyId = 'Para Birimi gereklidir.';
    if (data.items.length === 0) errors.items = 'En az bir kalem eklenmelidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (formData: SalesProformaRequestDto) => {
    if (!validateForm(formData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      if (editingProforma) {
        await SalesProformaService.updateSalesProforma(editingProforma.proformaId, formData);
        showNotification('success', 'Proforma başarıyla güncellendi!');
      } else {
        await SalesProformaService.createSalesProforma(formData);
        showNotification('success', 'Proforma başarıyla oluşturuldu!');
      }
      resetForm();
      fetchProformas();
    } catch (error) {
      console.error('Error submitting proforma:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error 
        ? (error as {response?: {data?: {message?: string}}}).response?.data?.message || 'Proforma kaydedilirken bir hata oluştu.'
        : 'Proforma kaydedilirken bir hata oluştu.';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const exportData = () => {
    const csvContent = [
      ['Belge No', 'Cari Kart', 'Tarih', 'Durum', 'Toplam Tutar', 'Para Birimi'],
      ...filteredProformas.map(p => [
        p.documentNo,
        p.accountName || '-',
        p.date ? new Date(p.date).toLocaleDateString('tr-TR') : '-',
        p.status,
        p.totalPrice.toFixed(2),
        p.currencyCode
      ])
    ].map(row => row.join(',')).join('\n');
  
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `satis_proformalari_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleEdit = async (proforma: SalesProformaResponseDto) => {
    try {
      const detailedProforma = await SalesProformaService.getSalesProformaById(proforma.proformaId);
      setEditingProforma(detailedProforma);
      setIsModalOpen(true);
      setFormErrors({});
    } catch (error) {
      console.error('Error fetching proforma details:', error);
      showNotification('error', 'Proforma detayları yüklenirken bir hata oluştu.');
    }
  };

  const handleDelete = async (proformaId: string) => {
    if (!window.confirm('Bu proformai silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await SalesProformaService.deleteSalesProforma(proformaId);
      showNotification('success', 'Proforma başarıyla silindi!');
      fetchProformas();
    } catch (error) {
      console.error('Error deleting proforma:', error);
      showNotification('error', 'Proforma silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingProforma(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  const getStatusBadge = (status: string) => {
    return <DocumentStatusBadge status={status} />;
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
              <h1 className="text-lg font-semibold text-gray-900">Satış Proformaleri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Satış proformalerinizi görüntüleyin ve yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={() => {
                  setEditingProforma(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Proforma
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Proforma</p>
            <p className="text-xl font-semibold text-gray-900">
              {proformas.length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Açık Proforma</p>
            <p className="text-xl font-semibold text-gray-900">
              {proformas.filter(o => o.status === 'OPEN').length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Tamamlanan</p>
            <p className="text-xl font-semibold text-gray-900">
              {proformas.filter(o => o.status === 'CLOSED').length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Belge no veya cari ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Durumlar</option>
              <option value="OPEN">Açık</option>
              <option value="CLOSED">Tamamlandı</option>
              <option value="PARTIALLY_CLOSED">Kısmi Tamamlandı</option>
              <option value="CANCELLED">İptal</option>
            </select>
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : filteredProformas.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Proforma bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinize uygun proforma bulunamadı.'
                : 'Henüz proforma oluşturulmamış.'}
            </p>
            <button
              onClick={() => {
                setEditingProforma(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Proformayı Oluştur
            </button>
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Belge No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cari Kart
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tarih
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Toplam Tutar
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((proforma) => (
                    <tr key={proforma.proformaId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{proforma.documentNo}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{proforma.accountName || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {proforma.date ? new Date(proforma.date).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(proforma.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(proforma.totalPrice ?? 0).toFixed(2)} {proforma.currencyCode || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(proforma)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(proforma.proformaId)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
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
              <div className="flex space-x-1">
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
      <SalesProformaModal
        open={isModalOpen}
        onClose={resetForm}
        onSubmit={handleSubmit}
        initialData={editingProforma}
        loading={isLoading}
        errors={formErrors}
        accounts={accounts}
        currencies={currencies}
        warehouses={warehouses}
        stocks={stocks}
        services={services}
        costs={costs}
        units={units}
        taxes={taxes}
        employees={employees}
        companyId={companyId}
        branchId={branchId}
      />
      </div>
    </div>
  );
};

export default SalesProformaPage;

