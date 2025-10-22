import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, Warehouse, Download, AlertCircle, CheckCircle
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
import { useAuth } from '../../context/AuthContext';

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
  const [selectedTypeId, setSelectedTypeId] = useState('');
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
      
      const matchesType = !selectedTypeId || warehouse.warehouseTypeId === selectedTypeId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && warehouse.isActive) ||
        (selectedStatus === 'INACTIVE' && !warehouse.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
    setFilteredWarehouses(filtered);
  }, [searchTerm, selectedTypeId, selectedStatus, warehouses]);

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Depo Yönetimi</h1>
          <p className="text-gray-600 dark:text-gray-400">Depolarınızı görüntüleyin ve yönetin</p>
        </div>
        <button
          onClick={() => {
            setEditingWarehouse(null);
            setCities([]);
            setTowns([]);
            setIsModalOpen(true);
          }}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yeni Depo Ekle
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`p-4 rounded-lg flex items-center ${
          notification.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 mr-2" />
          ) : (
            <AlertCircle className="w-5 h-5 mr-2" />
          )}
          {notification.message}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
              <Warehouse className="w-5 h-5 text-slate-600 dark:text-slate-200" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Depo</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">{warehouses.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 dark:bg-green-700 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-200" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Aktif Depo</p>
              <p className="text-xl font-semibold text-green-600">{warehouses.filter(wh => wh.isActive).length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 dark:bg-red-700 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-200" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pasif Depo</p>
              <p className="text-xl font-semibold text-red-600">{warehouses.filter(wh => !wh.isActive).length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-700 rounded-lg">
              <Warehouse className="w-5 h-5 text-blue-600 dark:text-blue-200" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Depo Tipi</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">{warehouseTypes.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and View Mode */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Depo kodu, adı ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          
          <select
            value={selectedTypeId}
            onChange={(e) => setSelectedTypeId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Tüm Depo Tipleri</option>
            {warehouseTypes.map(type => (
              <option key={type.warehouseTypeId} value={type.warehouseTypeId}>{type.typeName}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Tüm Durumlar</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Pasif</option>
          </select>
        </div>
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">{filteredWarehouses.length}</span> depo bulundu
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === 'cards' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              Kartlar
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === 'table' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              Tablo
            </button>
            <button
              onClick={exportData}
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1" />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredWarehouses.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <Warehouse className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Depo bulunamadı</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {searchTerm ? 'Arama kriterlerinize uygun depo bulunamadı.' : 'Henüz depo eklenmemiş.'}
          </p>
          <button
            onClick={() => {
              setEditingWarehouse(null);
              setCities([]);
              setTowns([]);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            İlk Depoyu Ekle
          </button>
        </div>
      ) : (
        <>
          {/* Cards View */}
          {viewMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {currentItems.map((warehouse) => (
                <div key={warehouse.warehouseId} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <Warehouse className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {warehouse.warehouseName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">#{warehouse.warehouseCode}</p>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(warehouse)}
                        className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(warehouse.warehouseId)}
                        className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Durum:</span>
                      <span className={`text-sm font-medium ${
                        warehouse.isActive ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {warehouse.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                    {warehouse.warehouseTypeName && (
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Tip:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{warehouse.warehouseTypeName}</span>
                      </div>
                    )}
                    {warehouse.warehouseCityName && (
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Şehir:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{warehouse.warehouseCityName}</span>
                      </div>
                    )}
                    {warehouse.warehouseAddress && (
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        <span>Adres:</span>
                        <p className="font-medium text-gray-900 dark:text-white mt-1 line-clamp-2">{warehouse.warehouseAddress}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Table View */}
          {viewMode === 'table' && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Depo Kodu
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Depo Adı
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Tip
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Şehir
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {currentItems.map((warehouse) => (
                      <tr key={warehouse.warehouseId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mr-3">
                              <Warehouse className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {warehouse.warehouseCode}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">{warehouse.warehouseName}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">{warehouse.warehouseTypeName || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">{warehouse.warehouseCityName || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            warehouse.isActive 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {warehouse.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(warehouse)}
                              className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(warehouse.warehouseId)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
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
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-700 dark:text-gray-400">
              <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> - <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filteredWarehouses.length)}</span> arası,
              toplam <span className="font-medium">{filteredWarehouses.length}</span> kayıt
            </div>
            <div className="flex space-x-1">
              <button
                onClick={() => setCurrentPage((prev: number) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Önceki
              </button>
              <span className="px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev: number) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600"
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
  );
};

export default WarehouseManagement;
