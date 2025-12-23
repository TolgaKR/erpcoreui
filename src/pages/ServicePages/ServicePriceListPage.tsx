import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, Download, AlertCircle, CheckCircle, FileText
} from 'lucide-react';
import { useAuth } from '../../context';
import {
  ServicePriceListResponseDto,
  ServicePriceListRequestDto,
  ServicePriceDefRequestDto,
  ServicePriceDefResponseDto
} from '../../types/servicePrice';
import { ServicePriceListService } from '../../services/servicePriceListService';
import { ServicePriceDefService } from '../../services/servicePriceDefService';
import ServicePriceListModal from '../../modals/service/ServicePriceListModal';
import { ServiceCardResponse } from '../../services/serviceService';
import { UnitResponseDto } from '../../types/unit';
import { CurrencyResponseDto } from '../../types/currency';
import { getAllServiceCards } from '../../services/serviceService';
import { UnitService } from '../../services/unitService';
import { CurrencyService } from '../../services/currencyService';

interface FormErrors {
  [key: string]: string;
}

const ServicePriceListPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [priceLists, setPriceLists] = useState<ServicePriceListResponseDto[]>([]);
  const [filteredPriceLists, setFilteredPriceLists] = useState<ServicePriceListResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPriceList, setEditingPriceList] = useState<ServicePriceListResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const [serviceCards, setServiceCards] = useState<ServiceCardResponse[]>([]);
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);

  const ITEMS_PER_PAGE = 8;
  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';
  const userId = user?.id || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchPriceLists = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const result = await ServicePriceListService.getAllServicePriceLists(companyId);
      if (result.ok && result.data) {
        setPriceLists(result.data);
      } else {
        showNotification('error', result.message || 'Fiyat listeleri yüklenemedi.');
      }
    } catch (error: any) {
      console.error('Error fetching price lists:', error);
      showNotification('error', error.response?.data?.message || 'Fiyat listeleri yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  const fetchDropdownData = useCallback(async () => {
    if (!companyId) return;
    try {
      const [servicesResult, unitsResult, currenciesResult] = await Promise.all([
        getAllServiceCards(companyId),
        UnitService.getAllUnits(companyId),
        CurrencyService.getAllCurrencies()
      ]);

      if (servicesResult.ok && servicesResult.data) setServiceCards(servicesResult.data);
      if (unitsResult.ok && unitsResult.data) setUnits(unitsResult.data);
      if (currenciesResult.ok && currenciesResult.data) setCurrencies(currenciesResult.data);

    } catch (error: any) {
      console.error('Error fetching dropdown data:', error);
      showNotification('error', 'Açılır liste verileri yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    if (!authLoading) {
      fetchPriceLists();
      fetchDropdownData();
    }
  }, [authLoading, fetchPriceLists, fetchDropdownData]);

  useEffect(() => {
    const filtered = priceLists.filter(list => {
      const matchesSearch = !searchTerm ||
        list.priceListName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        list.priceListCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = selectedStatus === '' ||
        (selectedStatus === 'ACTIVE' && list.isActive) ||
        (selectedStatus === 'INACTIVE' && !list.isActive);

      return matchesSearch && matchesStatus;
    });
    setFilteredPriceLists(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, priceLists]);

  const totalPages = Math.ceil(filteredPriceLists.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredPriceLists.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const validateForm = (data: ServicePriceListRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.priceListCode) errors.priceListCode = 'Fiyat listesi kodu gereklidir.';
    if (!data.priceListName) errors.priceListName = 'Fiyat listesi adı gereklidir.';
    if (!data.companyId) errors.companyId = 'Şirket ID gereklidir.';
    if (!data.branchId) errors.branchId = 'Şube ID gereklidir.';
    // priceDefinitions için validation modal içinde yapılacak
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (formData: ServicePriceListRequestDto) => {
    // Modal branchId alanı göstermiyor; kullanıcıdan otomatik doldur.
    const dataToSave: ServicePriceListRequestDto = {
      ...formData,
      companyId,
      branchId: formData.branchId || branchId,
    };

    if (!validateForm(dataToSave)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      throw new Error('VALIDATION_ERROR');
    }

    setIsLoading(true);
    try {
      let result;
      if (editingPriceList) {
        result = await ServicePriceListService.updateServicePriceList(
          editingPriceList.servicePriceListId,
          dataToSave,
          companyId,
          userId
        );
      } else {
        result = await ServicePriceListService.createServicePriceList(dataToSave, companyId, userId);
      }
      
      if (result.ok && result.data) {
        showNotification('success', editingPriceList ? 'Fiyat listesi başarıyla güncellendi!' : 'Yeni fiyat listesi oluşturuldu!');
        resetForm();
        fetchPriceLists();
      } else {
        showNotification('error', result.message || 'İşlem başarısız.');
        throw new Error(result.message || 'REQUEST_FAILED');
      }
    } catch (error: any) {
      console.error('Error saving price list:', error);
      showNotification('error', error.response?.data?.message || 'Fiyat listesi kaydedilirken bir hata oluştu.');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (list: ServicePriceListResponseDto) => {
    setEditingPriceList(list);
    setIsModalOpen(true);
    setFormErrors({});
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bu fiyat listesini silmek istediğinizden emin misiniz?')) return;

    setIsLoading(true);
    try {
      const result = await ServicePriceListService.deleteServicePriceList(id, companyId, userId);
      if (result.ok) {
        showNotification('success', 'Fiyat listesi başarıyla silindi!');
        fetchPriceLists();
      } else {
        showNotification('error', result.message || 'Silme işlemi başarısız.');
      }
    } catch (error: any) {
      console.error('Error deleting price list:', error);
      showNotification('error', error.response?.data?.message || 'Fiyat listesi silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = useCallback(() => {
    setEditingPriceList(null);
    setIsModalOpen(false);
    setFormErrors({});
  }, []);

  const exportData = () => {
    const csvContent = [
      ['Kod', 'Adı', 'KDV Dahil', 'Aktif', 'Oluşturulma Tarihi'],
      ...filteredPriceLists.map(list => [
        list.priceListCode,
        list.priceListName,
        list.isTaxIncluded ? 'Evet' : 'Hayır',
        list.isActive ? 'Evet' : 'Hayır',
        list.creationDate ? new Date(list.creationDate).toLocaleDateString('tr-TR') : ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `hizmet_fiyat_listeleri_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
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

  if (!user || !companyId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded border p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Yetkilendirme Hatası</h3>
          <p className="text-sm text-gray-600">
            Kullanıcı bilgileri alınamadı veya şirket ID'si eksik. Lütfen tekrar giriş yapın veya yöneticinize danışın.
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
              <h1 className="text-lg font-semibold text-gray-900">Hizmet Fiyat Listeleri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Hizmet fiyat listelerini yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-l-md ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-r-md ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Tablo
                </button>
              </div>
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
                  setEditingPriceList(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Fiyat Listesi
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Liste</p>
            <p className="text-xl font-semibold text-gray-900">{priceLists.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Aktif</p>
            <p className="text-xl font-semibold text-gray-900">
              {priceLists.filter(list => list.isActive).length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Pasif</p>
            <p className="text-xl font-semibold text-gray-900">
              {priceLists.filter(list => !list.isActive).length}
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
                placeholder="Fiyat listesi adı veya kodu ile ara..."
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
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : filteredPriceLists.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Hiç Hizmet Fiyat Listesi Bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : 'İlk hizmet fiyat listenizi oluşturun.'
              }
            </p>
            <button
              onClick={() => {
                setEditingPriceList(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Fiyat Listesini Oluştur
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((list) => (
              <div key={list.servicePriceListId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border-slate-200">
                    Fiyat Listesi
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(list)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(list.servicePriceListId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 mb-2">
                  <div className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">Kod:</span> {list.priceListCode}
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm">{list.priceListName}</h3>
                </div>

                <div className="flex items-center justify-between border-t pt-2">
                  <span className="text-xs text-gray-500">Durum:</span>
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded border ${
                    list.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {list.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  <span className="font-medium text-gray-700">KDV Dahil:</span> {list.isTaxIncluded ? 'Evet' : 'Hayır'}
                </div>
                <div className="text-xs text-gray-500">
                  {list.creationDate ? new Date(list.creationDate).toLocaleDateString('tr-TR') : ''}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kod
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Adı
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KDV Dahil
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Oluşturulma Tarihi
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((list) => (
                    <tr key={list.servicePriceListId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{list.priceListCode}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{list.priceListName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${
                           list.isTaxIncluded ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                        }`}>
                           {list.isTaxIncluded ? 'Evet' : 'Hayır'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${
                          list.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                        }`}>
                          {list.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {list.creationDate ? new Date(list.creationDate).toLocaleDateString('tr-TR') : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(list)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(list.servicePriceListId)}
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

        {/* ServicePriceListModal */}
        {isModalOpen && (
          <ServicePriceListModal
            open={isModalOpen}
            onClose={resetForm}
            onSubmit={handleSubmit}
            initialData={editingPriceList}
            loading={isLoading}
            errors={formErrors}
            companyId={companyId}
            userId={userId}
            serviceCards={serviceCards}
            units={units}
            currencies={currencies}
          />
        )}
      </div>
    </div>
  );
};

export default ServicePriceListPage;

