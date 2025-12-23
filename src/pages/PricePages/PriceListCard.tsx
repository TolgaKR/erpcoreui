import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2, DollarSign,
  Building2, AlertCircle, CheckCircle, 
  X, Save, RefreshCw, Tag
} from 'lucide-react';
import { 
  getAllStockPriceLists, 
  createStockPriceList, 
  updateStockPriceList, 
  deleteStockPriceList,
  updateStockPriceListStatus 
} from '../../services/stockPriceListService';
import { 
  createStockPriceDef, 
  updateStockPriceDef, 
  deleteStockPriceDef
} from '../../services/stockPriceDefService';
import { getAllUnits } from '../../services/unitService';
import { getAllStockCards } from '../../services/stockService';
import { StockPriceListResponseDto, StockPriceListRequestDto, PriceDefinitionResponseDto } from '../../types/stockPriceList';
import { StockPriceDefRequestDto } from '../../types/stockPriceDef';
import { UnitResponseDto } from '../../types/unit';
import { StockCardResponseDto } from '../../types/stock';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

interface PriceDefFormData {
  priceListId: string;
  stockCardId: string;
  unitId: string;
  priceOrder: number;
  stockPrice: number;
  isActive: boolean;
  currency: string;
  priceType: string;
}

const PriceListCard: React.FC = () => {
  const [priceLists, setPriceLists] = useState<StockPriceListResponseDto[]>([]);
  const [filteredPriceLists, setFilteredPriceLists] = useState<StockPriceListResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPriceDefModalOpen, setIsPriceDefModalOpen] = useState(false);
  const [editingPriceList, setEditingPriceList] = useState<StockPriceListResponseDto | null>(null);
  const [editingPriceDef, setEditingPriceDef] = useState<PriceDefinitionResponseDto | null>(null);
  const [selectedPriceList, setSelectedPriceList] = useState<StockPriceListResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [stockCards, setStockCards] = useState<StockCardResponseDto[]>([]);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { user } = useAuth();

  const initialPriceListFormData: StockPriceListRequestDto = useMemo(() => ({
    companyId: user?.companyId || '',
    branchId: user?.branchId || '',
    priceListCode: '',
    priceListName: '',
    isTaxIncluded: false,
    isActive: true,
    priceDefinitions: []
  }), [user?.companyId, user?.branchId]);

  const initialPriceDefFormData: PriceDefFormData = useMemo(() => ({
    priceListId: '',
    stockCardId: '',
    unitId: '',
    priceOrder: 1,
    stockPrice: 0,
    isActive: true,
    currency: 'TRY',
    priceType: 'SALE'
  }), []);

  const [priceListFormData, setPriceListFormData] = useState<StockPriceListRequestDto>(initialPriceListFormData);
  const [priceDefFormData, setPriceDefFormData] = useState<PriceDefFormData>(initialPriceDefFormData);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchPriceLists = useCallback(async () => {
    if (!user?.companyId) {
      console.warn('⚠️ User bilgileri eksik - companyId yok');
      showNotification('error', 'Kullanıcı bilgileri eksik. Lütfen tekrar giriş yapın.');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔄 Fiyat listeleri çekiliyor...', { companyId: user.companyId });
      // Şirkete ait + global fiyat listelerini getir
      const response = await getAllStockPriceLists(user.companyId);
      console.log('📋 Fiyat listeleri API response:', response);
      
      if ('ok' in response && response.ok) {
        setPriceLists(response.data);
        setFilteredPriceLists(response.data);
        console.log('✅ Fiyat listeleri başarıyla yüklendi:', response.data.length, 'adet');
        console.log('📊 Global listeler:', response.data.filter(p => !p.companyId).length, 'adet');
        console.log('📊 Şirkete özel listeler:', response.data.filter(p => p.companyId === user.companyId).length, 'adet');
      } else {
        console.error('❌ Fiyat listeleri API hatası:', response);
        const errorMessage = !('ok' in response) || response.ok ? 'Fiyat listeleri yüklenemedi' : (response.message ?? 'Fiyat listeleri yüklenemedi');
        showNotification('error', errorMessage);
      }
    } catch (error) {
      console.error('💥 Fiyat listesi yükleme hatası:', error);
      showNotification('error', 'Fiyat listeleri yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId]);

  const fetchUnitsAndStockCards = useCallback(async () => {
    if (!user?.companyId) return;
    
    try {
      const [unitsResponse, stockCardsResponse] = await Promise.all([
        getAllUnits(),
        getAllStockCards(user.companyId, user.branchId)
      ]);

      if ('ok' in unitsResponse && unitsResponse.ok) {
        setUnits(unitsResponse.data);
      }

      if ('ok' in stockCardsResponse && stockCardsResponse.ok) {
        setStockCards(stockCardsResponse.data);
      }
    } catch (error) {
      console.error('Birim ve stok kartları yükleme hatası:', error);
    }
  }, [user?.companyId, user?.branchId]);

  useEffect(() => {
    fetchPriceLists();
    fetchUnitsAndStockCards();
  }, [fetchPriceLists, fetchUnitsAndStockCards]);

  useEffect(() => {
    let filtered = priceLists;

    if (searchTerm) {
      filtered = filtered.filter(priceList =>
        priceList.priceListName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        priceList.priceListCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedStatus) {
      filtered = filtered.filter(priceList => {
        if (selectedStatus === 'active') return priceList.isActive;
        if (selectedStatus === 'inactive') return !priceList.isActive;
        return true;
      });
    }

    setFilteredPriceLists(filtered);
  }, [priceLists, searchTerm, selectedStatus]);

  const validatePriceListForm = (): boolean => {
    const errors: FormErrors = {};

    if (!priceListFormData.priceListCode.trim()) {
      errors.priceListCode = 'Fiyat listesi kodu gerekli';
    } else if (priceListFormData.priceListCode.length < 2) {
      errors.priceListCode = 'Fiyat listesi kodu en az 2 karakter olmalı';
    }

    if (!priceListFormData.priceListName.trim()) {
      errors.priceListName = 'Fiyat listesi adı gerekli';
    } else if (priceListFormData.priceListName.length < 3) {
      errors.priceListName = 'Fiyat listesi adı en az 3 karakter olmalı';
    }

    // Duplicate code check
    const existingPriceList = priceLists.find(p => 
      p.priceListCode.toLowerCase() === priceListFormData.priceListCode.toLowerCase() &&
      p.stockPriceListId !== editingPriceList?.stockPriceListId
    );
    if (existingPriceList) {
      errors.priceListCode = 'Bu kod zaten kullanılıyor';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePriceDefForm = (): boolean => {
    const errors: FormErrors = {};

    if (!priceDefFormData.stockCardId) {
      errors.stockCardId = 'Stok kartı seçimi gerekli';
    }

    if (!priceDefFormData.unitId) {
      errors.unitId = 'Birim seçimi gerekli';
    }

    if (priceDefFormData.stockPrice <= 0) {
      errors.stockPrice = 'Fiyat 0\'dan büyük olmalı';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreatePriceList = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePriceListForm()) {
      console.log('❌ Form validation failed:', formErrors);
      return;
    }

    setIsLoading(true);
    try {
      console.log('🚀 Fiyat listesi kaydediliyor...', priceListFormData);
      console.log('📋 User bilgileri:', { companyId: user?.companyId, branchId: user?.branchId });
      
      const response = editingPriceList 
        ? await updateStockPriceList(editingPriceList.stockPriceListId, priceListFormData, user?.companyId, user?.id)
        : await createStockPriceList(priceListFormData, user?.companyId, user?.id);

      console.log('📋 Fiyat listesi API response:', response);

      if ('ok' in response && response.ok) {
        console.log('✅ Fiyat listesi başarıyla kaydedildi');
        showNotification('success', editingPriceList ? 'Fiyat listesi güncellendi' : 'Fiyat listesi oluşturuldu');
        setIsModalOpen(false);
        setPriceListFormData(initialPriceListFormData);
        setEditingPriceList(null);
        fetchPriceLists();
      } else {
        console.error('❌ Fiyat listesi kaydetme hatası:', response);
        const errorMessage = !('ok' in response) || response.ok ? 'İşlem başarısız' : (response.message ?? 'İşlem başarısız');
        showNotification('error', errorMessage);
      }
    } catch (error) {
      console.error('💥 Fiyat listesi kaydetme exception:', error);
      showNotification('error', 'Fiyat listesi kaydedilirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePriceDef = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePriceDefForm() || !selectedPriceList) return;

    setIsLoading(true);
    try {
      const requestData: StockPriceDefRequestDto = {
        companyId: user?.companyId || '',
        branchId: user?.branchId || '',
        priceListId: selectedPriceList.stockPriceListId,
        stockCardId: priceDefFormData.stockCardId,
        unitId: priceDefFormData.unitId,
        priceOrder: priceDefFormData.priceOrder,
        stockPrice: priceDefFormData.stockPrice,
        isActive: priceDefFormData.isActive,
        currency: priceDefFormData.currency,
        priceType: priceDefFormData.priceType
      };

      console.log('🚀 Fiyat tanımı kaydediliyor...', requestData);
      
      const response = editingPriceDef 
        ? await updateStockPriceDef(editingPriceDef.priceId, requestData)
        : await createStockPriceDef(requestData);
      
      console.log('📋 Fiyat tanımı API response:', response);

      if ('ok' in response && response.ok) {
        showNotification('success', editingPriceDef ? 'Fiyat tanımı güncellendi' : 'Fiyat tanımı oluşturuldu');
        setIsPriceDefModalOpen(false);
        setPriceDefFormData(initialPriceDefFormData);
        setEditingPriceDef(null);
        fetchPriceLists();
      } else {
        const errorMessage = !('ok' in response) || response.ok ? 'İşlem başarısız' : (response.message ?? 'İşlem başarısız');
        showNotification('error', errorMessage);
      }
    } catch (error) {
      console.error('Fiyat tanımı kaydetme hatası:', error);
      showNotification('error', 'Fiyat tanımı kaydedilirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePriceList = async (id: string) => {
    if (!window.confirm('Bu fiyat listesini silmek istediğinizden emin misiniz?')) return;

    setIsLoading(true);
    try {
      await deleteStockPriceList(id, user?.companyId, user?.id);
      showNotification('success', 'Fiyat listesi silindi');
      fetchPriceLists();
    } catch (error) {
      console.error('Fiyat listesi silme hatası:', error);
      showNotification('error', 'Fiyat listesi silinirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePriceDef = async (id: string) => {
    if (!window.confirm('Bu fiyat tanımını silmek istediğinizden emin misiniz?')) return;

    setIsLoading(true);
    try {
      await deleteStockPriceDef(id);
      showNotification('success', 'Fiyat tanımı silindi');
      fetchPriceLists();
    } catch (error) {
      console.error('Fiyat tanımı silme hatası:', error);
      showNotification('error', 'Fiyat tanımı silinirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    setIsLoading(true);
    try {
      await updateStockPriceListStatus(id, !currentStatus, user?.companyId, user?.id);
      showNotification('success', `Fiyat listesi ${!currentStatus ? 'aktif' : 'pasif'} edildi`);
      fetchPriceLists();
    } catch (error) {
      console.error('Durum güncelleme hatası:', error);
      showNotification('error', 'Durum güncellenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const openEditModal = (priceList: StockPriceListResponseDto) => {
    setEditingPriceList(priceList);
    setPriceListFormData({
      companyId: priceList.companyId,
      branchId: priceList.branchId,
      priceListCode: priceList.priceListCode,
      priceListName: priceList.priceListName,
      isTaxIncluded: priceList.isTaxIncluded,
      isActive: priceList.isActive,
      priceDefinitions: []
    });
    setIsModalOpen(true);
  };

  const openPriceDefModal = (priceList: StockPriceListResponseDto, priceDef?: PriceDefinitionResponseDto) => {
    setSelectedPriceList(priceList);
    if (priceDef) {
      setEditingPriceDef(priceDef);
      setPriceDefFormData({
        priceListId: priceDef.priceListId,
        stockCardId: priceDef.stockCardId,
        unitId: priceDef.unitId,
        priceOrder: priceDef.priceOrder,
        stockPrice: priceDef.stockPrice,
        isActive: priceDef.isActive,
        currency: priceDef.currency,
        priceType: priceDef.priceType
      });
    } else {
      setEditingPriceDef(null);
      setPriceDefFormData({
        ...initialPriceDefFormData,
        priceListId: priceList.stockPriceListId
      });
    }
    setIsPriceDefModalOpen(true);
  };

  const resetForm = useCallback(() => {
    setPriceListFormData(initialPriceListFormData);
    setEditingPriceList(null);
    setFormErrors({});
    setIsModalOpen(false);
  }, [initialPriceListFormData]);

  const resetPriceDefForm = useCallback(() => {
    setPriceDefFormData(initialPriceDefFormData);
    setEditingPriceDef(null);
    setSelectedPriceList(null);
    setFormErrors({});
    setIsPriceDefModalOpen(false);
  }, [initialPriceDefFormData]);

  // Keyboard navigation
  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPriceDefModalOpen) {
          resetPriceDefForm();
        } else if (isModalOpen) {
          resetForm();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isModalOpen, isPriceDefModalOpen, resetForm, resetPriceDefForm]); // Bağımlılıkları ekledim

  // Pagination
  const totalPages = Math.ceil(filteredPriceLists.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentPriceLists = filteredPriceLists.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {notification.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 mr-2" />
                ) : (
                  <AlertCircle className="w-4 h-4 mr-2" />
                )}
                <span>{notification.message}</span>
              </div>
              <button 
                onClick={() => setNotification(null)}
                className="ml-3 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Tag className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Fiyat Listeleri</h1>
                <p className="text-sm text-gray-600 mt-0.5">Stok fiyat listelerini yönetin</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-l ${
                    viewMode === 'cards' ? 'bg-slate-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-r ${
                    viewMode === 'table' ? 'bg-slate-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Tablo
                </button>
              </div>
              <button
                onClick={fetchPriceLists}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-slate-200 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-slate-400"
                title="Listeyi yenile"
                aria-label="Fiyat listelerini yenile"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-slate-400"
                aria-label="Yeni fiyat listesi oluştur"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Fiyat Listesi
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <DollarSign className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{priceLists.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-slate-700" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {priceLists.filter(p => p.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-slate-700" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {priceLists.filter(p => !p.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-slate-700" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Global</p>
                <p className="text-lg font-semibold text-gray-900">
                  {priceLists.filter(p => !p.companyId).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Fiyat listesi ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border border-slate-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-slate-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="active">Aktif</option>
              <option value="inactive">Pasif</option>
            </select>
            <div></div>
            <div></div>
            <div></div>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredPriceLists.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
          </div>
        ) : viewMode === 'cards' ? (
          currentPriceLists.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {currentPriceLists.map((priceList) => (
                <div key={priceList.stockPriceListId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Tag className="w-5 h-5 text-slate-700" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{priceList.priceListName}</h3>
                        <p className="text-sm text-gray-500">{priceList.priceListCode}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      priceList.isActive 
                        ? 'bg-slate-100 text-slate-700 border border-slate-200' 
                        : 'bg-white text-slate-500 border border-slate-200'
                    }`}>
                      {priceList.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Tip:</span>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {priceList.companyId ? 'Şirkete Özel' : 'Global'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Şirket:</span>
                      <span className="text-gray-900">{priceList.companyName || 'Tüm Şirketler'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Şube:</span>
                      <span className="text-gray-900">{priceList.branchName || 'Tüm Şubeler'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">KDV Dahil:</span>
                      <span className="text-gray-900">{priceList.isTaxIncluded ? 'Evet' : 'Hayır'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Fiyat Sayısı:</span>
                      <span className="text-gray-900">{priceList.priceDefinitions?.length || 0}</span>
                    </div>
                  </div>

                  {/* Price Definitions */}
                  {priceList.priceDefinitions && priceList.priceDefinitions.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Fiyat Tanımları</h4>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {priceList.priceDefinitions.map((priceDef) => (
                          <div key={priceDef.priceId} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                            <div>
                              <span className="font-medium">{priceDef.stockCardCode}</span>
                              <span className="text-gray-500 ml-2">({priceDef.unitName})</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{priceDef.stockPrice} {priceDef.currency}</span>
                              <button
                                onClick={() => openPriceDefModal(priceList, priceDef)}
                                className="text-slate-600 hover:text-slate-900"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeletePriceDef(priceDef.priceId)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openPriceDefModal(priceList)}
                        className="inline-flex items-center px-3 py-1 text-xs border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Fiyat Ekle
                      </button>
                      <button
                        onClick={() => openEditModal(priceList)}
                        className="inline-flex items-center px-3 py-1 text-xs border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        Düzenle
                      </button>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleToggleStatus(priceList.stockPriceListId, priceList.isActive)}
                        className="px-2 py-1 text-xs rounded border border-slate-200 text-gray-700 hover:bg-gray-50"
                      >
                        {priceList.isActive ? 'Pasifleştir' : 'Aktifleştir'}
                      </button>
                      <button
                        onClick={() => handleDeletePriceList(priceList.stockPriceListId)}
                        className="p-1 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded border p-8 text-center mb-4">
              <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz fiyat listesi yok</h3>
              <p className="text-gray-500 mb-4">İlk fiyat listenizi oluşturmak için butona tıklayın.</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Fiyat Listesi
              </button>
            </div>
          )
        ) : ( /* viewMode === 'table' */
          currentPriceLists.length > 0 ? (
            <div className="bg-white rounded border overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fiyat Listesi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Şirket/Şube
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        KDV Dahil
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fiyat Sayısı
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentPriceLists.map((priceList) => (
                      <tr key={priceList.stockPriceListId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{priceList.priceListName}</div>
                            <div className="text-sm text-gray-500">{priceList.priceListCode}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}>
                              {priceList.companyId ? 'Özel' : 'Global'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-900">{priceList.companyName || 'Tüm Şirketler'}</div>
                          <div className="text-sm text-gray-500">{priceList.branchName || 'Tüm Şubeler'}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-900">
                            {priceList.isTaxIncluded ? 'Evet' : 'Hayır'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            priceList.isActive 
                              ? 'bg-slate-100 text-slate-700 border border-slate-200' 
                              : 'bg-white text-slate-500 border border-slate-200'
                          }`}>
                            {priceList.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {priceList.priceDefinitions?.length || 0}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => openPriceDefModal(priceList)}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(priceList)}
                              className="text-slate-600 hover:text-slate-900"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(priceList.stockPriceListId, priceList.isActive)}
                              className="px-2 py-1 text-xs rounded border border-slate-200 text-gray-700 hover:bg-gray-50"
                            >
                              {priceList.isActive ? 'Pasifleştir' : 'Aktifleştir'}
                            </button>
                            <button
                              onClick={() => handleDeletePriceList(priceList.stockPriceListId)}
                              className="text-red-600 hover:text-red-900"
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
          ) : (
            <div className="bg-white rounded border p-8 text-center mb-4">
              <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz fiyat listesi yok</h3>
              <p className="text-gray-500 mb-4">İlk fiyat listenizi oluşturmak için butona tıklayın.</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Fiyat Listesi
              </button>
            </div>
          )
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredPriceLists.length)}</span> arası, 
                toplam <span className="font-medium">{filteredPriceLists.length}</span> kayıt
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
                  {currentPage} / {totalPages}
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

        {/* Price List Modal */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-[100000] flex justify-end bg-black/50 backdrop-blur-sm"
            tabIndex={-1}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="relative w-full max-w-2xl h-full bg-white dark:bg-gray-900 shadow-2xl rounded-l-2xl flex flex-col transition-transform duration-300 ease-in-out animate-slide-in-right border"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingPriceList ? 'Fiyat Listesi Düzenle' : 'Yeni Fiyat Listesi'}
                  </h3>
                  <button
                    onClick={resetForm}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleCreatePriceList} className="px-6 py-6 max-h-[100vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Price List Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Temel Bilgiler
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Fiyat Listesi Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Fiyat Listesi Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={priceListFormData.priceListCode}
                          onChange={(e) => setPriceListFormData({ ...priceListFormData, priceListCode: e.target.value })}
                          placeholder="FL-001"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.priceListCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.priceListCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.priceListCode}
                          </div>
                        )}
                      </div>

                      {/* Fiyat Listesi Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Fiyat Listesi Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={priceListFormData.priceListName}
                          onChange={(e) => setPriceListFormData({ ...priceListFormData, priceListName: e.target.value })}
                          placeholder="Standart Fiyat Listesi"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.priceListName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.priceListName && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.priceListName}
                          </div>
                        )}
                      </div>

                      {/* KDV Durumu */}
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          KDV Durumu
                        </label>
                        <div className="flex items-center space-x-6">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="isTaxIncluded"
                              checked={priceListFormData.isTaxIncluded}
                              onChange={() => setPriceListFormData({ ...priceListFormData, isTaxIncluded: true })}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">KDV Dahil</span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="isTaxIncluded"
                              checked={!priceListFormData.isTaxIncluded}
                              onChange={() => setPriceListFormData({ ...priceListFormData, isTaxIncluded: false })}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">KDV Hariç</span>
                          </label>
                        </div>
                      </div>

                      {/* Durum */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Durum
                        </label>
                        <select
                          value={priceListFormData.isActive ? 'ACTIVE' : 'INACTIVE'}
                          onChange={(e) => setPriceListFormData({...priceListFormData, isActive: e.target.value === 'ACTIVE'})}
                          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent dark:bg-gray-800 dark:text-gray-100"
                        >
                          <option value="ACTIVE">Aktif</option>
                          <option value="INACTIVE">Pasif</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 mr-3"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-md shadow-sm"
                  >
                    {isLoading ? (
                      <div className="animate-spin mr-2">
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {editingPriceList ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Price Definition Modal */}
        {isPriceDefModalOpen && (
          <div
            className="fixed inset-0 z-[100000] flex justify-end bg-black/50 backdrop-blur-sm"
            tabIndex={-1}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="relative w-full max-w-2xl h-full bg-white dark:bg-gray-900 shadow-2xl rounded-l-2xl flex flex-col transition-transform duration-300 ease-in-out animate-slide-in-right border"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingPriceDef ? 'Fiyat Tanımı Düzenle' : 'Yeni Fiyat Tanımı'}
                  </h3>
                  <button
                    onClick={resetPriceDefForm}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleCreatePriceDef} className="px-6 py-6 max-h-[100vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Price Definition Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Tag className="w-4 h-4 mr-2" />
                      Fiyat Bilgileri
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Stok Kartı */}
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok Kartı <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={priceDefFormData.stockCardId}
                          onChange={(e) => setPriceDefFormData({ ...priceDefFormData, stockCardId: e.target.value })}
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockCardId ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        >
                          <option value="">Stok kartı seçin...</option>
                          {stockCards.map((stock) => (
                            <option key={stock.stockId} value={stock.stockId}>
                              {stock.stockCode} - {stock.stockName}
                            </option>
                          ))}
                        </select>
                        {formErrors.stockCardId && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockCardId}
                          </div>
                        )}
                      </div>

                      {/* Birim */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Birim <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={priceDefFormData.unitId}
                          onChange={(e) => setPriceDefFormData({ ...priceDefFormData, unitId: e.target.value })}
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.unitId ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        >
                          <option value="">Birim seçin...</option>
                          {units.map((unit) => (
                            <option key={unit.unitId} value={unit.unitId}>
                              {unit.unitName}
                            </option>
                          ))}
                        </select>
                        {formErrors.unitId && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.unitId}
                          </div>
                        )}
                      </div>

                      {/* Fiyat */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Fiyat <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={priceDefFormData.stockPrice}
                          onChange={(e) => setPriceDefFormData({ ...priceDefFormData, stockPrice: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00"
                          step="0.01"
                          min="0"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockPrice ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.stockPrice && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockPrice}
                          </div>
                        )}
                      </div>

                      {/* Para Birimi */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Para Birimi <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={priceDefFormData.currency}
                          onChange={(e) => setPriceDefFormData({ ...priceDefFormData, currency: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent border-gray-300"
                        >
                          <option value="TRY">TRY</option>
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                        </select>
                      </div>

                      {/* Fiyat Tipi */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Fiyat Tipi <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={priceDefFormData.priceType}
                          onChange={(e) => setPriceDefFormData({ ...priceDefFormData, priceType: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent border-gray-300"
                        >
                          <option value="SALE">Satış</option>
                          <option value="PURCHASE">Alış</option>
                          <option value="LIST">Liste</option>
                        </select>
                      </div>

                      {/* Sıra */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sıra <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={priceDefFormData.priceOrder}
                          onChange={(e) => setPriceDefFormData({ ...priceDefFormData, priceOrder: parseInt(e.target.value) || 1 })}
                          placeholder="1"
                          min="1"
                          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent border-gray-300"
                        />
                      </div>

                      {/* Durum */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Durum
                        </label>
                        <select
                          value={priceDefFormData.isActive ? 'ACTIVE' : 'INACTIVE'}
                          onChange={(e) => setPriceDefFormData({...priceDefFormData, isActive: e.target.value === 'ACTIVE'})}
                          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent dark:bg-gray-800 dark:text-gray-100"
                        >
                          <option value="ACTIVE">Aktif</option>
                          <option value="INACTIVE">Pasif</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={resetPriceDefForm}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 mr-3"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-md shadow-sm"
                  >
                    {isLoading ? (
                      <div className="animate-spin mr-2">
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {editingPriceDef ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PriceListCard;
