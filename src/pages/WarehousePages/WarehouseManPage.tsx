import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, Download, AlertCircle, CheckCircle, Package, Filter, X
} from 'lucide-react';
import WarehouseModal from '../../modals/warehouse/WarehouseModal';
import { WarehouseResponseDto, WarehouseRequestDto } from '../../types/warehouse';
import { WarehouseTypeResponseDto } from '../../types/warehouseType';
import { AdressCountryResponseDto } from '../../types/adressCountry';
import { AdressCityResponseDto } from '../../types/adressCity';
import { AdressTownResponseDto } from '../../types/adressTown';
import { WarehouseService } from '../../services/warehouseService';
import { WarehouseTypeService } from '../../services/warehouseTypeService';
import { AdressCountryService } from '../../services/adressCountryService';
import { AdressCityService } from '../../services/adressCityService';
import { AdressTownService } from '../../services/adressTownService';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const WarehouseManagement: React.FC = () => {
  const { user, loading } = useAuth();
  
  const [warehouses, setWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [warehouseTypes, setWarehouseTypes] = useState<WarehouseTypeResponseDto[]>([]);
  const [countries, setCountries] = useState<AdressCountryResponseDto[]>([]);
  const [cities, setCities] = useState<AdressCityResponseDto[]>([]);
  const [towns, setTowns] = useState<AdressTownResponseDto[]>([]);
  const [filteredWarehouses, setFilteredWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 8; // Resetting to 8 for now, as it was 8 previously

  const totalPages = Math.ceil(filteredWarehouses.length / ITEMS_PER_PAGE);

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';
  const branchCode = (user as { branchCode?: string })?.branchCode || 
                     localStorage.getItem('branchCode') || 
                     '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchWarehouses = useCallback(async () => {
    if (!companyId || !branchId) return;
    setIsLoading(true);
    try {
      const data = await WarehouseService.getAllWarehousesByCompanyAndBranch(companyId, branchId);
      console.log('Fetched warehouses:', data);
      setWarehouses(data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      showNotification('error', 'Depolar yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId, showNotification]);

  const fetchWarehouseTypes = useCallback(async () => {
    if (!companyId) return;
    try {
      const data = await WarehouseTypeService.getAllWarehouseTypesByCompany(companyId);
      console.log('Fetched warehouse types:', data);
      setWarehouseTypes(data);
    } catch (error) {
      console.error('Error fetching warehouse types:', error);
      showNotification('error', 'Depo tipleri yüklenirken bir hata oluştu.');
    }
  }, [companyId, showNotification]);

  const fetchCountries = useCallback(async () => {
    try {
      const data = await AdressCountryService.getAllAdressCountries();
      console.log('Fetched countries:', data);
      setCountries(data);
    } catch (error) {
      console.error('Error fetching countries:', error);
      showNotification('error', 'Ülkeler yüklenirken bir hata oluştu.');
    }
  }, [showNotification]);

  const fetchCities = useCallback(async (countryId: string) => {
    try {
      const data = await AdressCityService.getAllAdressCitiesByCountry(countryId);
      console.log('Fetched cities for country', countryId, ':', data);
      setCities(data);
    } catch (error) {
      console.error('Error fetching cities:', error);
      showNotification('error', 'Şehirler yüklenirken bir hata oluştu.');
    }
  }, [showNotification]);

  const fetchTowns = useCallback(async (cityId: string) => {
    try {
      const data = await AdressTownService.getAllAdressTownsByCity(cityId);
      console.log('Fetched towns for city', cityId, ':', data);
      setTowns(data);
    } catch (error) {
      console.error('Error fetching towns:', error);
      showNotification('error', 'İlçeler yüklenirken bir hata oluştu.');
    }
  }, [showNotification]);

  useEffect(() => {
    fetchWarehouses();
    fetchWarehouseTypes();
    fetchCountries();
  }, [fetchWarehouses, fetchWarehouseTypes, fetchCountries]);

  useEffect(() => {
    const filtered = warehouses.filter(warehouse => {
      const matchesSearch = !searchTerm ||
        warehouse.warehouseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        warehouse.warehouseCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && warehouse.isActive) ||
        (selectedStatus === 'INACTIVE' && !warehouse.isActive);

      return matchesSearch && matchesStatus;
    });
    setFilteredWarehouses(filtered);
  }, [searchTerm, selectedStatus, warehouses]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredWarehouses.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const validateForm = (data: WarehouseRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.warehouseCode) errors.warehouseCode = 'Depo Kodu gereklidir.';
    if (!data.warehouseName) errors.warehouseName = 'Depo Adı gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: WarehouseRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      if (editingWarehouse) {
        await WarehouseService.updateWarehouse(editingWarehouse.warehouseId, modalFormData);
        setWarehouses(prev => prev.map(w =>
          w.warehouseId === editingWarehouse.warehouseId ? { ...editingWarehouse, ...modalFormData } : w
        ));
        showNotification('success', 'Depo başarıyla güncellendi!');
      } else {
        const newWarehouse = await WarehouseService.createWarehouse(modalFormData);
        setWarehouses(prev => [newWarehouse, ...prev]);
        showNotification('success', 'Depo başarıyla eklendi!');
      }
      resetForm();
      fetchWarehouses();
    } catch (error) {
      console.error('Error submitting warehouse:', error);
      showNotification('error', 'Depo kaydedilirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (warehouse: WarehouseResponseDto) => {
    setEditingWarehouse(warehouse);
    if (warehouse.warehouseCountryId) {
      fetchCities(warehouse.warehouseCountryId);
    }
    if (warehouse.warehouseCityId) {
      fetchTowns(warehouse.warehouseCityId);
    }
    setIsModalOpen(true);
    setFormErrors({});
  };

  const handleDelete = async (warehouseId: string) => {
    if (!window.confirm('Bu depoyu silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await WarehouseService.deleteWarehouse(warehouseId);
      setWarehouses(prev => prev.filter(w => w.warehouseId !== warehouseId));
      showNotification('success', 'Depo başarıyla silindi!');
    } catch (error) {
      console.error('Error deleting warehouse:', error);
      showNotification('error', 'Depo silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCountryChange = useCallback((countryId: string) => {
    if (countryId) {
      fetchCities(countryId);
    } else {
      setCities([]);
      setTowns([]);
    }
  }, [fetchCities]);

  const handleCityChange = useCallback((cityId: string) => {
    if (cityId) {
      fetchTowns(cityId);
    } else {
      setTowns([]);
    }
  }, [fetchTowns]);

  const resetForm = () => {
    setEditingWarehouse(null);
    setIsModalOpen(false);
    setCities([]);
    setTowns([]);
    setFormErrors({});
  };

  const exportData = () => {
    const csv = [
      ['Depo Kodu', 'Depo Adı', 'Depo Tipi', 'Şehir', 'Adres', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredWarehouses.map(wh => [
        wh.warehouseCode,
        wh.warehouseName,
        wh.warehouseTypeName || '-',
        wh.warehouseCityName || '-',
        wh.warehouseAddress || '-',
        wh.isActive ? 'Aktif' : 'Pasif',
        wh.creationDate ? new Date(wh.creationDate).toLocaleDateString('tr-TR') : '-'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'depolar.csv';
    a.click();
  };

  // Loading kontrolü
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

  // User kontrolü
  if (!user || !companyId || !branchId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Yetkilendirme Hatası</h3>
          <p className="text-gray-600">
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
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm transition-all ${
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
              <button onClick={() => setNotification(null)} className="ml-2 text-gray-500 hover:text-gray-700">
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Depo Yönetimi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Depolarınızı görüntüleyin ve yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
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
                  setEditingWarehouse(null);
                  setCities([]);
                  setTowns([]);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Depo Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Package className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{warehouses.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {warehouses.filter(wh => wh.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {warehouses.filter(wh => !wh.isActive).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Depo kodu, adı ile ara..."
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
          <div className="bg-white rounded-lg border p-12 text-center shadow-sm">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Veriler yükleniyor...</p>
          </div>
        ) : filteredWarehouses.length === 0 ? (
          <div className="bg-white rounded-lg border p-12 text-center shadow-sm">
            <div className="text-gray-400 mb-4">
              <Package className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Depo bulunamadı</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? 'Arama kriterlerinize uygun depo bulunamadı.' : 'Henüz depo eklenmemiş.'}
            </p>
            <button
              onClick={() => {
                setEditingWarehouse(null);
                setCities([]);
                setTowns([]);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Depoyu Ekle
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {currentItems.map((warehouse) => (
                <div key={warehouse.warehouseId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                  <div className="flex justify-between items-start mb-2">
                    <span className="px-2 py-0.5 rounded text-xs font-medium border bg-slate-100 text-slate-700 border-slate-200">
                      Depo
                    </span>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(warehouse)}
                        disabled={isLoading}
                        className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(warehouse.warehouseId)}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5 mb-2">
                    <div className="text-xs text-gray-500">
                      <span className="font-medium text-gray-700">Depo Kodu:</span> {warehouse.warehouseCode || 'N/A'}
                    </div>
                    <h3 className="font-medium text-gray-900 text-sm">{warehouse.warehouseName || 'İsimsiz'}</h3>
                  </div>

                  <div className="flex items-center justify-between border-t pt-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                      warehouse.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                    }`}>
                      {warehouse.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {warehouse.warehouseCityName || '-'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-white rounded border overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Depo Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tip & Şehir
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((warehouse) => (
                      <tr key={warehouse.warehouseId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{warehouse.warehouseCode}</div>
                          <div className="text-xs text-gray-500">{warehouse.warehouseName}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{warehouse.warehouseTypeName || '-'}</div>
                          <div className="text-xs text-gray-500">{warehouse.warehouseCityName || '-'}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                            warehouse.isActive 
                              ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                              : 'bg-red-100 text-red-700 border-red-200'
                          }`}>
                            {warehouse.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(warehouse)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(warehouse.warehouseId)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border p-3">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> - <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filteredWarehouses.length)}</span> arası,
                toplam <span className="font-medium">{filteredWarehouses.length}</span> kayıt
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Önceki
                </button>
                <span className="px-3 py-1.5 text-xs font-medium text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <WarehouseModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingWarehouse}
          loading={isLoading}
          errors={formErrors}
          warehouseTypes={warehouseTypes}
          countries={countries}
          cities={cities}
          towns={towns}
          onCountryChange={handleCountryChange}
          onCityChange={handleCityChange}
          companyId={companyId}
          branchId={branchId}
          branchCode={branchCode}
        />
      </div>
    </div>
  );
};

export default WarehouseManagement;
