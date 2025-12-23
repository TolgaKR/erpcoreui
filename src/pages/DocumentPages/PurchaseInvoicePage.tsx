import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, FileText, AlertCircle, CheckCircle, RotateCcw
} from 'lucide-react';
import SalesInvoiceModal from '../../modals/accountTransaction/SalesInvoiceModal';
import { AccountTransactionResponseDto, AccountTransactionRequestDto, DocumentType } from '../../types/accountTransaction';
import { AccountTransactionService } from '../../services/accountTransactionService';
import { AccountService } from '../../services/accountService';
import { CurrencyService } from '../../services/currencyService';
import { WarehouseService } from '../../services/warehouseService';
import { getAllStockCards } from '../../services/stockService';
import { getAllServiceCards, ServiceCardResponse } from '../../services/serviceService';
import { CostCardService } from '../../services/costCardService';
import { UnitService } from '../../services/unitService';
import { TaxService } from '../../services/taxService';
import { BusinessCenterService } from '../../services/businessCenterService';
import { useAuth } from '../../context';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';
import { WarehouseResponseDto } from '../../types/warehouse';
import { StockCardResponseDto } from '../../types/stock';
import { CostCardResponseDto } from '../../types/cost';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { BusinessCenterResponseDto } from '../../types/businessCenter';
import { DocumentStatusBadge } from '../../components/common/DocumentStatusBadge';

interface FormErrors {
  [key: string]: string;
}

const PurchaseInvoicePage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  
  const [invoices, setInvoices] = useState<AccountTransactionResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [stocks, setStocks] = useState<StockCardResponseDto[]>([]);
  const [services, setServices] = useState<ServiceCardResponse[]>([]);
  const [costs, setCosts] = useState<CostCardResponseDto[]>([]);
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<AccountTransactionResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<AccountTransactionRequestDto | null>(null);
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

  const fetchInvoices = useCallback(async () => {
    if (!companyId || !branchId) {
      return;
    }
    setIsLoading(true);
    try {
      const [purchaseData, returnData] = await Promise.all([
        AccountTransactionService.getTransactionsByType(
          companyId,
          branchId,
          DocumentType.PURCHASE_INVOICE
        ),
        AccountTransactionService.getTransactionsByType(
          companyId,
          branchId,
          DocumentType.PURCHASE_RETURN_INVOICE
        )
      ]);
      
      const combinedData = [...purchaseData, ...returnData];
      setInvoices(combinedData);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      showNotification('error', 'Faturalar yüklenirken bir hata oluştu.');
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
      } else {
        showNotification('error', 'Stok kartları yüklenemedi.');
      }
    } catch (error) {
      console.error('Error fetching stocks:', error);
      showNotification('error', 'Stok kartları yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchServices = useCallback(async () => {
    if (!companyId) return;
    try {
      const response = await getAllServiceCards(companyId);
      if (response.ok && response.data) {
        setServices(response.data);
      } else {
        showNotification('error', 'Hizmet kartları yüklenemedi.');
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      showNotification('error', 'Hizmet kartları yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  const fetchCosts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await CostCardService.getAllCostCardsByCompanyAndBranch(companyId, branchId);
      setCosts(data);
    } catch (error) {
      console.error('Error fetching costs:', error);
      showNotification('error', 'Masraf kartları yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchUnits = useCallback(async () => {
    if (!companyId) return;
    try {
      const response = await UnitService.getAllUnits(companyId);
      if (response.ok && response.data) {
        setUnits(response.data);
      } else {
        showNotification('error', 'Birimler yüklenemedi.');
      }
    } catch (error) {
      console.error('Error fetching units:', error);
      showNotification('error', 'Birimler yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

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
    fetchInvoices();
    fetchAccounts();
    fetchCurrencies();
    fetchWarehouses();
    fetchStocks();
    fetchServices();
    fetchCosts();
    fetchUnits();
    fetchTaxes();
    fetchBusinessCenters();
  }, [fetchInvoices, fetchAccounts, fetchCurrencies, fetchWarehouses, fetchStocks, fetchServices, fetchCosts, fetchUnits, fetchTaxes, fetchBusinessCenters]);

  useEffect(() => {
    const filtered = invoices.filter(invoice => {
      const matchesSearch = !searchTerm ||
        invoice.documentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (invoice.accountName && invoice.accountName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = !selectedStatus || (invoice.status ? invoice.status === selectedStatus : true);

      return matchesSearch && matchesStatus;
    });
    setFilteredInvoices(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, invoices]);

  const totalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredInvoices.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const validateForm = (data: AccountTransactionRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.documentNo) errors.documentNo = 'Belge Numarası gereklidir.';
    if (!data.accountId) errors.accountId = 'Cari Kart gereklidir.';
    if (!data.currencyId) errors.currencyId = 'Para Birimi gereklidir.';
    if (!data.items || data.items.length === 0) errors.items = 'En az bir kalem eklemelisiniz.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const mapResponseToRequest = (invoice: AccountTransactionResponseDto): AccountTransactionRequestDto => {
    return {
      accountTransactionId: invoice.accountTransactionId,
      companyId: invoice.companyId,
      branchId: invoice.branchId,
      accountId: invoice.accountId,
      currencyId: invoice.currencyId,
      documentNo: invoice.documentNo,
      documentCode: invoice.documentCode,
      documentType: invoice.documentType,
      date: invoice.date,
      dueDate: invoice.dueDate,
      validityDays: invoice.validityDays,
      status: invoice.status,
      discountRate: invoice.discountRate,
      discountAmount: invoice.discountAmount,
      totalPriceWithoutTax: invoice.totalPriceWithoutTax,
      totalTax: invoice.totalTax,
      totalPrice: invoice.totalPrice,
      description: invoice.description,
      warehouseId: invoice.warehouseId,
      businessCenterId: invoice.businessCenterId,
      personnelId: invoice.personnelId,
      items: invoice.items || [],
    };
  };

  const handleSubmit = async (modalFormData: AccountTransactionRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    const cleanedData: AccountTransactionRequestDto = {
      companyId: modalFormData.companyId,
      branchId: modalFormData.branchId,
      accountId: modalFormData.accountId,
      currencyId: modalFormData.currencyId,
      documentNo: modalFormData.documentNo,
      documentType: modalFormData.documentType,
      date: modalFormData.date,
      warehouseId: modalFormData.warehouseId || undefined,
      businessCenterId: modalFormData.businessCenterId || undefined,
      documentCode: modalFormData.documentCode || undefined,
      items: modalFormData.items.map(item => ({
        itemId: item.itemId,
        itemType: item.itemType,
        quantity: Number(item.quantity),
        unitId: item.unitId,
        unitPrice: Number(item.unitPrice),
        taxRate: Number(item.taxRate),
        description: item.description || undefined,
        warehouseId: item.warehouseId || undefined,
      }))
    };

    setIsLoading(true);

    try {
      if (editingInvoice) {
        await AccountTransactionService.updateTransaction(editingInvoice.accountTransactionId || '', cleanedData);
        showNotification('success', 'Fatura başarıyla güncellendi!');
      } else {
        await AccountTransactionService.createTransaction(cleanedData);
        showNotification('success', 'Fatura başarıyla oluşturuldu!');
      }
      resetForm();
      fetchInvoices();
    } catch (error) {
      console.error('Error submitting invoice:', error);
      const axiosError = error as {
        response?: { data?: unknown; status?: number; headers?: unknown };
        message?: string;
      };

      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
      const asString = (v: unknown): string | undefined =>
        typeof v === 'string' ? v : undefined;

      const data = asRecord(axiosError?.response?.data);

      let errorMessage =
        asString(data?.message) ||
        asString(data?.error) ||
        asString(data?.detail) ||
        axiosError?.message ||
        'Bilinmeyen hata';

      const possibleFieldErrors = data
        ? (data.fieldErrors ?? data.errors ?? data.validationErrors)
        : undefined;

      if (Array.isArray(possibleFieldErrors) && possibleFieldErrors.length > 0) {
        errorMessage = possibleFieldErrors
          .map((e) => {
            const r = asRecord(e);
            return (
              asString(r?.defaultMessage) ||
              asString(r?.message) ||
              asString(r?.field) ||
              ''
            );
          })
          .filter(Boolean)
          .join(' • ');
      } else if (possibleFieldErrors && typeof possibleFieldErrors === 'object' && !Array.isArray(possibleFieldErrors)) {
        errorMessage = Object.entries(possibleFieldErrors as Record<string, unknown>)
          .map(([k, v]) => `${k}: ${String(v)}`)
          .join(' • ');
      } else if (data && !data.message && !data.error && !data.detail) {
        try {
          errorMessage = JSON.stringify(data);
        } catch {
          // ignore
        }
      }

      showNotification('error', 'Fatura kaydedilirken bir hata oluştu: ' + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (invoice: AccountTransactionResponseDto) => {
    setEditingInvoice(mapResponseToRequest(invoice));
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (transactionId: string) => {
    if (!window.confirm('Bu faturayı silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await AccountTransactionService.deleteTransaction(transactionId);
      setInvoices(prev => prev.filter(inv => inv.accountTransactionId !== transactionId));
      showNotification('success', 'Fatura başarıyla silindi!');
    } catch (error) {
      console.error('Error deleting invoice:', error);
      showNotification('error', 'Fatura silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingInvoice(null);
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

  const purchaseInvoices = invoices.filter(inv => inv.documentType === DocumentType.PURCHASE_INVOICE);
  const returnInvoices = invoices.filter(inv => inv.documentType === DocumentType.PURCHASE_RETURN_INVOICE);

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
              <h1 className="text-lg font-semibold text-gray-900">Alış Faturaları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Faturalarınızı yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingInvoice(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Fatura
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Alış Faturası</p>
            <p className="text-xl font-semibold text-gray-900">{purchaseInvoices.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">İade Faturası</p>
            <p className="text-xl font-semibold text-gray-900">{returnInvoices.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Tutar</p>
            <p className="text-xl font-semibold text-gray-900">
              {(invoices.reduce((sum, inv) => sum + (inv.totalPrice || 0), 0)).toFixed(2)} ₺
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
        ) : filteredInvoices.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Fatura bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinize uygun fatura bulunamadı.'
                : 'Henüz fatura eklenmemiş.'}
            </p>
            <button
              onClick={() => {
                setEditingInvoice(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Faturayı Oluştur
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
                      Cari
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tarih
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Toplam
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((invoice) => {
                    const isReturn = invoice.documentType === DocumentType.PURCHASE_RETURN_INVOICE;
                    return (
                      <tr
                        key={invoice.accountTransactionId}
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
                            <div className="text-sm font-medium text-gray-900">
                              {invoice.documentNo}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{invoice.accountName || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {invoice.date ? new Date(invoice.date).toLocaleDateString('tr-TR') : '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <DocumentStatusBadge status={(invoice as { status?: string }).status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="text-sm font-semibold text-gray-900">
                            {(invoice.totalPrice ?? 0).toFixed(2)} {invoice.currencyCode || ''}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(invoice)}
                              disabled={isLoading}
                              className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(invoice.accountTransactionId)}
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
      <SalesInvoiceModal
        open={isModalOpen}
        onClose={resetForm}
        onSubmit={handleSubmit}
        initialData={editingInvoice}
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
        businessCenters={businessCenters}
        companyId={companyId}
        branchId={branchId}
        documentType={DocumentType.PURCHASE_INVOICE}
      />
      </div>
    </div>
  );
};

export default PurchaseInvoicePage;
