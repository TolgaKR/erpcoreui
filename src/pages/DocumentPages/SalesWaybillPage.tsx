import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, AlertCircle, CheckCircle, FileText, RotateCcw } from 'lucide-react';
import SalesWaybillModal from '../../modals/accountTransaction/SalesWaybillModal';
import { SalesWaybillResponseDto, SalesWaybillRequestDto } from '../../types/salesWaybill';
import { SalesWaybillService } from '../../services/salesWaybillService';
import { AccountService } from '../../services/accountService';
import { CurrencyService } from '../../services/currencyService';
import { WarehouseService } from '../../services/warehouseService';
import { getAllStockCards } from '../../services/stockService';
import { getAllServiceCards, ServiceCardResponse } from '../../services/serviceService';
import { CostCardService } from '../../services/costCardService';
import { UnitService } from '../../services/unitService';
import { TaxService } from '../../services/taxService';
import { EmployeeService } from '../../services/employeeService';
import { BusinessCenterService } from '../../services/businessCenterService';
import { useAuth } from '../../context';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';
import { WarehouseResponseDto } from '../../types/warehouse';
import { StockCardResponseDto } from '../../types/stock';
import { CostCardResponseDto } from '../../types/cost';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { EmployeeResponseDto } from '../../types/employee';
import { BusinessCenterResponseDto } from '../../types/businessCenter';
import { DocumentStatusBadge } from '../../components/common/DocumentStatusBadge';

interface FormErrors {
  [key: string]: string;
}

const SalesWaybillPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  
  const [waybills, setWaybills] = useState<SalesWaybillResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [stocks, setStocks] = useState<StockCardResponseDto[]>([]);
  const [services, setServices] = useState<ServiceCardResponse[]>([]);
  const [costs, setCosts] = useState<CostCardResponseDto[]>([]);
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [filteredWaybills, setFilteredWaybills] = useState<SalesWaybillResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWaybill, setEditingWaybill] = useState<SalesWaybillResponseDto | null>(null);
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

  const fetchWaybills = useCallback(async () => {
    if (!companyId || !branchId) return;
    setIsLoading(true);
    try {
      const data = await SalesWaybillService.getWaybillsByCompanyId(companyId);
      setWaybills(data);
    } catch (error) {
      console.error('Error fetching irsaliyeler:', error);
      showNotification('error', 'İrsaliyeler yüklenirken bir hata oluştu.');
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

  const fetchBusinessCenters = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await BusinessCenterService.getAllBusinessCentersByCompany(companyId);
      setBusinessCenters(data);
    } catch (error) {
      console.error('Error fetching business centers:', error);
    }
  }, [companyId]);

  useEffect(() => {
    fetchWaybills();
    fetchAccounts();
    fetchCurrencies();
    fetchWarehouses();
    fetchStocks();
    fetchServices();
    fetchCosts();
    fetchUnits();
    fetchTaxes();
    fetchEmployees();
    fetchBusinessCenters();
  }, [fetchWaybills, fetchAccounts, fetchCurrencies, fetchWarehouses, fetchStocks, fetchServices, fetchCosts, fetchUnits, fetchTaxes, fetchEmployees, fetchBusinessCenters]);

  useEffect(() => {
    const filtered = waybills.filter(waybill => {
      const matchesSearch = !searchTerm ||
        waybill.documentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        waybill.accountName?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus || waybill.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
    setFilteredWaybills(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, waybills]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredWaybills.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredWaybills.length / ITEMS_PER_PAGE);

  const validateForm = (data: SalesWaybillRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.documentNo) errors.documentNo = 'Belge No gereklidir.';
    if (!data.accountId) errors.accountId = 'Cari Kart gereklidir.';
    if (!data.currencyId) errors.currencyId = 'Para Birimi gereklidir.';
    if (data.items.length === 0) errors.items = 'En az bir kalem eklenmelidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (formData: SalesWaybillRequestDto) => {
    if (!validateForm(formData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      if (editingWaybill) {
        await SalesWaybillService.updateWaybill(editingWaybill.waybillId, formData);
        showNotification('success', 'İrsaliye başarıyla güncellendi!');
      } else {
        await SalesWaybillService.createWaybill(formData);
        showNotification('success', 'İrsaliye başarıyla oluşturuldu!');
      }
      resetForm();
      fetchWaybills();
    } catch (error: any) {
      console.error('Error submitting irsaliye:', error);
      const errorMessage = error.response?.data?.message || error.message || 'İrsaliye kaydedilirken bir hata oluştu.';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (waybill: SalesWaybillResponseDto) => {
    try {
      const detailedWaybill = await SalesWaybillService.getWaybillById(waybill.waybillId);
      setEditingWaybill(detailedWaybill);
      setIsModalOpen(true);
      setFormErrors({});
    } catch (error) {
      console.error('Error fetching irsaliye details:', error);
      showNotification('error', 'İrsaliye detayları yüklenirken bir hata oluştu.');
    }
  };

  const handleDelete = async (waybillId: string) => {
    if (!window.confirm('Bu irsaliyeyi silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await SalesWaybillService.deleteWaybill(waybillId);
      showNotification('success', 'İrsaliye başarıyla silindi!');
      fetchWaybills();
    } catch (error) {
      console.error('Error deleting irsaliye:', error);
      showNotification('error', 'İrsaliye silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingWaybill(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  const getStatusBadge = (status: string) => {
    return <DocumentStatusBadge status={status} />;
  };

  // Statistics calculations
  const totalSalesWaybills = waybills.filter(w => w.documentType === 'SALES_WAYBILL').length;
  const totalSalesReturnWaybills = waybills.filter(w => w.documentType === 'SALES_RETURN_WAYBILL').length;
  const overallTotalAmount = waybills.reduce((sum, o) => sum + (o.totalPrice || 0), 0);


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
              <h1 className="text-lg font-semibold text-gray-900">Satış İrsaliyeleri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Satış irsaliyelerinizi görüntüleyin ve yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingWaybill(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni İrsaliye
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Yeni İrsaliye</p>
            <p className="text-xl font-semibold text-gray-900">
              {totalSalesWaybills}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">İade İrsaliyesi</p>
            <p className="text-xl font-semibold text-gray-900">
              {totalSalesReturnWaybills}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Tutar</p>
            <p className="text-xl font-semibold text-gray-900">
              {overallTotalAmount.toFixed(2)}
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
                placeholder="Belge no, cari adı ile ara..."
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
        ) : filteredWaybills.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">İrsaliye bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinize uygun irsaliye bulunamadı.'
                : 'Henüz irsaliye oluşturulmamış.'}
            </p>
            <button
              onClick={() => {
                setEditingWaybill(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk İrsaliyeyi Oluştur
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
                  {currentItems.map((waybill) => {
                    const isReturn = waybill.documentType === 'SALES_RETURN_WAYBILL';
                    return (
                      <tr
                        key={waybill.waybillId}
                        className={`hover:bg-gray-50 ${isReturn ? 'bg-orange-50' : ''}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {isReturn && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 border-orange-200">
                                <RotateCcw className="w-3 h-3 mr-1" />
                                İADE
                              </span>
                            )}
                            <div className="text-sm font-medium text-gray-900">{waybill.documentNo}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{waybill.accountName || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {waybill.date ? new Date(waybill.date).toLocaleDateString('tr-TR') : '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(waybill.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="text-sm font-semibold text-gray-900">
                            {(waybill.totalPrice ?? 0).toFixed(2)} {waybill.currencyCode || ''}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(waybill)}
                              disabled={isLoading}
                              className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(waybill.waybillId)}
                              disabled={isLoading}
                              className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
      <SalesWaybillModal
        open={isModalOpen}
        onClose={resetForm}
        onSubmit={handleSubmit}
        initialData={editingWaybill}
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
        businessCenters={businessCenters}
        companyId={companyId}
        branchId={branchId}
      />
      </div>
    </div>
  );
};

export default SalesWaybillPage;