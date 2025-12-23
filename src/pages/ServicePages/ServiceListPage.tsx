import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2, Briefcase, Calendar, 
  Building2, Hash, Calculator, Users, Download, Clock,
  Award, AlertCircle, CheckCircle, TrendingUp
} from 'lucide-react';
import ServiceModal from '../../modals/service/ServiceModal';
import { getAllServiceCards, createServiceCard, updateServiceCard, deleteServiceCard, ServiceCardResponse, ServiceCardRequest } from '../../services/serviceService';
import { getAllUnits } from '../../services/unitService';
import { getAllTaxes } from '../../services/taxService';
import { ServiceMainGroupService } from '../../services/serviceMainGroupService';
import { ServicePriceListService } from '../../services/servicePriceListService';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { ServiceMainGroupResponseDto } from '../../types/serviceMainGroup';
import { ServicePriceListResponseDto as ServicePriceListDto } from '../../types/servicePrice';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const ServiceCardListPage: React.FC = () => {
  // State Management
  const [services, setServices] = useState<ServiceCardResponse[]>([]);
  const [filteredServices, setFilteredServices] = useState<ServiceCardResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceCardResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // Database Data States
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [serviceMainGroups, setServiceMainGroups] = useState<ServiceMainGroupResponseDto[]>([]);
  const [servicePriceLists, setServicePriceLists] = useState<ServicePriceListDto[]>([]);
  
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Effects
  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const loadInitialData = useCallback(async (): Promise<void> => {
      setIsLoading(true);
      try {
      console.log('📊 Hizmet Kartı Verileri Yükleniyor...');
      console.log('🏢 Company ID:', user?.companyId);
      
      // Paralel olarak tüm verileri çek
      const [servicesResponse, unitsResponse, taxesResponse, serviceMainGroupsData, servicePriceListsResponse] = await Promise.all([
        getAllServiceCards(user?.companyId || ''),
        getAllUnits(user?.companyId || ''), // companyId eklendi!
        getAllTaxes(user?.companyId || ''),
        ServiceMainGroupService.getAllServiceMainGroupsByCompany(user?.companyId || ''),
        ServicePriceListService.getActiveServicePriceLists(user?.companyId || ''),
      ]);

      // API response'ları kontrol et
      const servicesData = servicesResponse.ok ? servicesResponse.data : [];
      const unitsData = unitsResponse.ok ? unitsResponse.data : [];
      const taxesData = taxesResponse.ok ? taxesResponse.data : [];
      const mainGroupsData = serviceMainGroupsData || [];
      const priceListsData = servicePriceListsResponse.ok ? (servicePriceListsResponse.data || []) : [];

      console.log('✅ Yüklenen Veriler:');
      console.log('  📦 Hizmetler:', servicesData.length);
      console.log('  📏 Birimler:', unitsData.length);
      console.log('  🧾 Vergiler:', taxesData.length);
      console.log('  📂 Ana Gruplar:', mainGroupsData.length);
      console.log('  💰 Fiyat Listeleri:', priceListsData.length);

      // Eğer birimler veya fiyat tipleri boşsa uyar
      if (unitsData.length === 0) {
        console.warn('⚠️ BİRİMLER BULUNAMADI! Lütfen önce birim tanımlayın.');
        showNotification('error', 'Birim bulunamadı. Lütfen önce birim tanımlayın.');
      }
      
      // Fiyat tipleri endpoint'i henüz implement edilmemiş, sadece console uyarı ver
      // Fiyat tipleri çağrısı kaldırıldı; endpoint hazır olduğunda tekrar eklenebilir.

      setServices(servicesData);
      setFilteredServices(servicesData);
      setUnits(unitsData);
      setTaxes(taxesData);
      setServiceMainGroups(mainGroupsData);
      setServicePriceLists(priceListsData);

      // İlk birim ve vergi değerleri ayarlandı
      } catch (error) {
      console.error('❌ Error loading initial data:', error);
      showNotification('error', 'Veriler yüklenirken bir hata oluştu.');
      } finally {
        setIsLoading(false);
      }
  }, [user?.companyId, showNotification]);

  useEffect(() => {
    if (user?.companyId) {
      loadInitialData();
    }
  }, [user?.companyId, loadInitialData]);

  // Filtering
  useEffect(() => {
    const filtered = services.filter(service => {
      return (
        (service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         service.serviceCode.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && service.isActive) ||
         (selectedStatus === 'INACTIVE' && !service.isActive))
      );
    });
    setFilteredServices(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, services]);

  // Pagination
  const totalPages = Math.ceil(filteredServices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredServices.slice(startIndex, endIndex);

  // Utility functions
  const getUnitIcon = (unitId: string): React.ReactNode => {
    switch (unitId) {
      case 'SAAT': return <Clock className="w-4 h-4" />;
      case 'GUN': return <Calendar className="w-4 h-4" />;
      case 'HAFTA': return <Calendar className="w-4 h-4" />;
      case 'AY': return <Calendar className="w-4 h-4" />;
      case 'PROJE': return <Briefcase className="w-4 h-4" />;
      case 'ADET': return <Hash className="w-4 h-4" />;
      case 'OTURUM': return <Users className="w-4 h-4" />;
      case 'RAPOR': return <Award className="w-4 h-4" />;
      default: return <Hash className="w-4 h-4" />;
    }
  };

  const getUnitLabel = (unitId: string): string => {
    const unit = units.find(u => u.unitId === unitId);
    return unit ? unit.unitName : unitId;
  };

  const getStatusColor = React.useCallback((isActive: boolean): string => {
    return isActive
      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
      : 'bg-red-100 text-red-700 border-red-200';
  }, []);

  const getTaxRateLabel = (taxRate: number): string => {
    if (taxRate === 0) return 'KDV Muaf';
    return `%${taxRate} KDV`;
  };

  // Event Handlers
  const handleSubmit = async (modalFormData: Omit<ServiceCardRequest, 'companyId' | 'branchId'>) => {
    // Modal'dan gelen veriyi doğrudan validate et
    const errors: FormErrors = {};
    if (!modalFormData.serviceName || !modalFormData.serviceName.trim()) errors.serviceName = 'Hizmet adı gereklidir';
    if (!modalFormData.serviceCode || !modalFormData.serviceCode.trim()) errors.serviceCode = 'Hizmet kodu gereklidir';
    if (!modalFormData.unitId || !modalFormData.unitId.trim()) errors.unitId = 'Birim seçilmelidir';
    if (modalFormData.taxRate === null || modalFormData.taxRate === undefined || isNaN(modalFormData.taxRate)) errors.taxRate = 'KDV oranı gereklidir';
    
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      if (editingService) {
        const response = await updateServiceCard(editingService.serviceId, {
          ...modalFormData,
          companyId: user?.companyId || '',
          branchId: user?.branchId || '',
        });
        if (response.ok) {
          setServices(prev => prev.map(s => s.serviceId === response.data.serviceId ? response.data : s));
        showNotification('success', 'Hizmet kartı başarıyla güncellendi');
        } else {
          throw new Error(response.message || 'Güncelleme hatası');
        }
      } else {
        if (!user?.companyId || !user?.branchId) {
          showNotification('error', 'Şirket veya şube bilgileri eksik.');
          setIsLoading(false);
          return;
        }
        const response = await createServiceCard({
          ...modalFormData,
          companyId: user.companyId,
          branchId: user.branchId,
        }, user.companyId, user.branchId);
        if (response.ok) {
          setServices(prev => [response.data, ...prev]);
        showNotification('success', 'Yeni hizmet kartı başarıyla eklendi');
        } else {
          throw new Error(response.message || 'Oluşturma hatası');
        }
      }
      
      resetForm();
    } catch (error) {
      console.error('Hizmet kartı işlemi sırasında hata oluştu:', error);
      showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (service: ServiceCardResponse) => {
    setEditingService(service);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu hizmet kartını silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await deleteServiceCard(id);
        setServices(prev => prev.filter(s => s.serviceId !== id));
        showNotification('success', 'Hizmet kartı başarıyla silindi');
      } catch (error) {
        console.error('Silme işlemi sırasında bir hata oluştu:', error);
        showNotification('error', 'Silme işlemi sırasında bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setFormErrors({});
    setEditingService(null);
    setIsModalOpen(false);
  };

  const exportData = () => {
    const csvContent = [
      ['Hizmet Kodu', 'Hizmet Adı', 'Birim', 'KDV Oranı', 'Durum', 'Şube', 'Şirket', 'Oluşturma Tarihi'],
      ...filteredServices.map(s => [
        s.serviceCode,
        s.serviceName,
        getUnitLabel(s.unitId),
        s.taxRate.toString(),
        s.isActive ? 'Aktif' : 'Pasif',
        s.branchName,
        s.companyName,
        new Date(s.creationDate).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `hizmet_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleSelectAll = () => {
    if (selectedServices.length === currentItems.length) {
      setSelectedServices([]);
    } else {
      setSelectedServices(currentItems.map(item => item.serviceId));
    }
  };

  const handleSelectService = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              )}
              <span className={`text-xs font-medium ${
                notification.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Hizmet Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Hizmet kartlarını yönetin</p>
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
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Hizmet Ekle
              </button>
            </div>
          </div>
        </div>


        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {/* Toplam Hizmet */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Briefcase className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam Hizmet</p>
                <p className="text-lg font-semibold text-gray-900">{services.length}</p>
              </div>
            </div>
          </div>

          {/* Aktif Hizmet */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif Hizmet</p>
                <p className="text-lg font-semibold text-gray-900">
                  {services.filter(s => s.isActive).length}
                </p>
              </div>
            </div>
          </div>

          {/* Pasif Hizmet */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif Hizmet</p>
                <p className="text-lg font-semibold text-gray-900">
                  {services.filter(s => !s.isActive).length}
                </p>
              </div>
            </div>
          </div>
        </div>


        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            {/* Hizmet Ara */}
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Hizmet adı veya kodu ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>

            {/* Durum Filtresi */}
            <div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              >
                <option value="">Tüm Durumlar</option>
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Pasif</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {currentItems.map((service) => (
                <div key={service.serviceId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                  <div className="flex justify-between items-start mb-3">
                    <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
                      Hizmet Kartı
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(service)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(service.serviceId)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 font-mono mb-1">{service.serviceCode}</p>
                    <h3 className="font-medium text-gray-900 text-sm leading-tight">{service.serviceName}</h3>
                  </div>

                  <div className="space-y-1 mb-3">
                    {/* KDV */}
                    <div className="text-xs text-gray-600">
                      KDV: %{service.taxRate}
                    </div>

                    {/* Durum */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Durum:</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(service.isActive)}`}>
                        {service.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                  </div>

                  {/* Oluşturulma Tarihi */}
                  <div className="text-xs text-gray-500 border-top pt-2 border-t">
                    <p>{service.creationDate ? new Date(service.creationDate).toLocaleDateString('tr-TR') : ''}</p>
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
                        <input
                          type="checkbox"
                          checked={selectedServices.length === currentItems.length && currentItems.length > 0}
                          onChange={handleSelectAll}
                          className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                        />
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Hizmet Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Birim & KDV
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Organizasyon
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturma
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((service) => (
                      <tr key={service.serviceId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedServices.includes(service.serviceId)}
                            onChange={() => handleSelectService(service.serviceId)}
                            className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {service.serviceName}
                            </div>
                            <div className="text-xs text-gray-500 font-mono">
                              {service.serviceCode}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <span className="font-medium">{getUnitLabel(service.unitId)}</span>
                            </div>
                            <span className={`text-xs font-medium ${service.taxRate === 0 ? 'text-green-600' : 'text-blue-600'}`}>
                              {getTaxRateLabel(service.taxRate)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`text-xs font-medium ${service.isActive ? 'text-green-600' : 'text-red-600'}`}>
                            {service.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              Şube: {service.branchName}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-3 h-3 mr-1 text-gray-400" />
                              Şirket: {service.companyName}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div>{new Date(service.creationDate).toLocaleDateString('tr-TR')}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {service.createdUserId}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(service)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 mr-2 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(service.serviceId)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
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
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredServices.length)}</span> arası, 
                toplam <span className="font-medium">{filteredServices.length}</span> hizmet gösteriliyor
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-xs text-gray-700">
                  Sayfa {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <ServiceModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingService}
          loading={isLoading}
          errors={formErrors}
          units={units}
          taxes={taxes}
          serviceMainGroups={serviceMainGroups}
          servicePriceLists={servicePriceLists}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default ServiceCardListPage;