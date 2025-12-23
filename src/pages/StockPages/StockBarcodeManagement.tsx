import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Plus, Edit, Trash2, Filter, Download, Package, Building2, 
  Hash, AlertCircle, CheckCircle, TrendingUp, BarChart3, X, Save
} from 'lucide-react';
import { StockBarcodeFormData as ModalFormData } from '../../modals/stock/StockBarcodeModal';
import {
  createBarcodeCard,
  updateBarcodeCard,
  deleteBarcodeCard,
  getAllBarcodeCards,
} from '../../services/barcodeCardService';
import { BarcodeCardResponseDto, BarcodeCardRequestDto } from '../../types/barcode';
import { BarcodeTypeResponseDto } from '../../types/barcodetype';
import { UnitResponseDto } from '../../types/unit';
import type { User } from '../../types/auth';
import { useAuth } from '../../context';
import { useMenu } from '../../context/MenuContext';
import { getAllSubMenus } from '../../services/subMenuService';
import { getAllBarcodeTypes } from '../../services/barcodeTypeService';
import { getAllUnits } from '../../services/unitService';
import { getStockCardByCode } from '../../services/stockService';

// TypeScript interface matching your Java DTO
interface StockBarcodeResponse {
  id: string;
  stockCardId: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string;
  barcodeCode: string;
  stockCode: string;
  stockName?: string;
  barcodeType: string;
  barcodeUnit: string;
  isMasterBarcode: boolean;
  branchCode: string;
  companyCode: string;
}



interface FormErrors {
  [key: string]: string;
}

// Mapping function: API response -> StockBarcodeResponse
function mapBarcodeDtoToStockBarcode(res: BarcodeCardResponseDto): StockBarcodeResponse {
  return {
    id: res.barcodeId,
    stockCardId: res.stockCardId,
    menuId: res.subMenuName || '', // İsim kullan
    mainMenuId: '', // API'de yoksa boş bırak
    createdUserId: res.createdUserId,
    createdAt: res.creationDate,
    barcodeCode: res.barcodeValue,
    stockCode: res.stockCardCode || res.barcodeStockCode || '', // edit için kod lazım
    stockName: res.stockCardName,
    barcodeType: res.barcodeTypeName || res.barcodeTypeId, // İsim varsa kullan, yoksa ID
    barcodeUnit: res.unitName || res.unitId, // İsim varsa kullan, yoksa ID
    isMasterBarcode: res.barcodeMaster,
    branchCode: res.branchName || res.branchId, // İsim varsa kullan, yoksa ID
    companyCode: res.companyName || res.companyId, // İsim varsa kullan, yoksa ID
  };
}

// Mapping function: StockBarcodeFormData -> BarcodeCardRequestDto
type BarcodeFormState = ModalFormData & { stockCardId?: string };

function mapFormDataToBarcodeDto(form: BarcodeFormState, user: User | null, subMenuId: string | null, stockCardId: string): BarcodeCardRequestDto {
  return {
    barcodeValue: form.barcodeCode,
    barcodeMaster: form.isMasterBarcode,
    barcodeOrder: 1,
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || '',
    subMenuId: subMenuId || '', // TypeScript için string olmalı
    barcodeTypeId: form.barcodeType,
    unitId: form.barcodeUnit,
    stockCardId: stockCardId, // her zaman parametreden gelsin
  };
}

const StockBarcodeManagement: React.FC = () => {
  const [barcodes, setBarcodes] = useState<StockBarcodeResponse[]>([]);
  const [filteredBarcodes, setFilteredBarcodes] = useState<StockBarcodeResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBarcodeType, setSelectedBarcodeType] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [selectedMasterType, setSelectedMasterType] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBarcode, setEditingBarcode] = useState<StockBarcodeResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { user } = useAuth();
  const { subMenuId, setSubMenuId, setMainMenuId } = useMenu();
  const [barcodeCardSubMenuId, setBarcodeCardSubMenuId] = useState<string | null>(null);
  const [barcodeTypes, setBarcodeTypes] = useState<BarcodeTypeResponseDto[]>([]);
  const [units, setUnits] = useState<UnitResponseDto[]>([]);

  // Debug: URL kontrolü
  console.log('🔍 Current URL:', window.location.pathname);

  // StockListPage'deki gibi initialFormData tanımla
  const initialFormData: ModalFormData = {
    barcodeCode: '',
    stockCode: '', // Artık boş başlayacak
    barcodeType: '', // API'den gelecek
    barcodeUnit: '', // API'den gelecek
    isMasterBarcode: false,
  };
  const [formData, setFormData] = useState<BarcodeFormState>(initialFormData);



  // Backend'den "Stok Barkod Kartı" veya "Barkod" içeren alt menü ID'sini çek
  useEffect(() => {    const fetchBarcodeCardSubMenuId = async () => {
      const result = await getAllSubMenus();
      if (result.ok) {
        // "Barkod" veya "Stok Barkod" menüsünü bul
        const barcodeCardMenu = result.data.find(menu => 
          menu.subMenuName.toLowerCase().includes('barkod') || 
          (menu.subMenuName.toLowerCase().includes('stok') && menu.subMenuName.toLowerCase().includes('barkod'))
        );
        if (barcodeCardMenu) {
          setBarcodeCardSubMenuId(barcodeCardMenu.subMenuId);
          setSubMenuId(barcodeCardMenu.subMenuId); // Context'e de set et
          console.log('Barkod Kartı SubMenu ID:', barcodeCardMenu.subMenuId);
        }
      }
    };
    fetchBarcodeCardSubMenuId();
  }, [setSubMenuId]);

  // subMenuId'yi context'e stok kartındaki gibi set et
  useEffect(() => {
    if (!subMenuId) {
      if (barcodeCardSubMenuId) {
        setSubMenuId(barcodeCardSubMenuId);
        localStorage.setItem('lastSubMenuId', barcodeCardSubMenuId);
      } else {
        const last = localStorage.getItem('lastSubMenuId');
        if (last) {
          setSubMenuId(last);
        }
      }
    }
  }, [subMenuId, setSubMenuId, barcodeCardSubMenuId]);

  // StockListPage'deki gibi fetchBarcodes fonksiyonu - Tüm barkodları çek
  const fetchBarcodes = useCallback(async () => {
      setIsLoading(true);
      try {
      console.log('🔄 Tüm barkodlar çekiliyor...');
      const result = await getAllBarcodeCards(user?.companyId);
      
      if (result.ok) {
        console.log('✅ Barkodlar başarıyla alındı:', result.data.length, 'adet');
        const mapped = result.data.map(mapBarcodeDtoToStockBarcode);
        setBarcodes(mapped);
        setFilteredBarcodes(mapped);
      } else {
        console.error('❌ Barkodlar alınamadı:', {
          status: result.status,
          message: result.message
        });
        
        if (result.status === 0) {
          showNotification('error', 'Backend sunucusuna bağlanılamıyor. API erişimi yok.');
        } else {
          showNotification('error', result.message || 'Barkodlar yüklenemedi');
        }
      }
      } catch (error) {
      console.error('💥 Barkodlar fetch hatası:', error);
      showNotification('error', 'Barkodlar yüklenirken beklenmeyen hata oluştu');
      } finally {
        setIsLoading(false);
    }
  }, [user?.companyId]);

  // Barkod türlerini çek
  useEffect(() => {
    const fetchBarcodeTypes = async () => {
      const result = await getAllBarcodeTypes();
      if (result.ok) {
        console.log('🔍 BarcodeTypes API Response:', result.data);
        setBarcodeTypes(result.data);
        // İlk barkod türünü default olarak seç (sadece boşsa)
        if (result.data.length > 0) {
          console.log('✅ İlk barkod türü seçiliyor:', result.data[0]);
          setFormData(prev => ({
            ...prev,
            barcodeType: prev.barcodeType || result.data[0].barcodeTypeId
          }));
        }
      } else {
        console.error('❌ BarcodeTypes API hatası:', result);
      }
    };
    fetchBarcodeTypes();
  }, []);

  // Birimleri çek
  useEffect(() => {
    const fetchUnits = async () => {
      const result = await getAllUnits();
      if (result.ok) {
        console.log('🔍 Units API Response:', result.data);
        setUnits(result.data);
        // İlk birimi default olarak seç (sadece boşsa)
        if (result.data.length > 0) {
          console.log('✅ İlk birim seçiliyor:', result.data[0]);
          setFormData(prev => ({
            ...prev,
            barcodeUnit: prev.barcodeUnit || result.data[0].unitId
          }));
        }
      } else {
        console.error('❌ Units API hatası:', result);
      }
    };
    fetchUnits();
  }, []);

  // Sayfa yüklendiğinde barkodları çek
  useEffect(() => {
    fetchBarcodes();
  }, [fetchBarcodes]);

  // StockListPage'deki gibi modal açıldığında formData'yı güncelle
  useEffect(() => {
    if (isModalOpen && user) {
      console.log('🔄 Modal açıldı, form data güncelleniyor...');
      console.log('👤 User bilgileri:', { companyId: user.companyId, branchId: user.branchId });
      
      // Modal açıldığında formData'yı sıfırla
      setFormData({
        barcodeCode: '',
        stockCode: '', // Kullanıcı girecek
        barcodeType: barcodeTypes.length > 0 ? barcodeTypes[0].barcodeTypeId : '',
        barcodeUnit: units.length > 0 ? units[0].unitId : '',
        isMasterBarcode: false,
        stockCardId: undefined,
      });
    }
  }, [isModalOpen, user, barcodeTypes, units]);

  const totalPages = Math.ceil(filteredBarcodes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredBarcodes.slice(startIndex, endIndex);

  useEffect(() => {
    const filtered = barcodes.filter(barcode => {
      return (
        (barcode.barcodeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         barcode.stockCode.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedBarcodeType === '' || barcode.barcodeType === selectedBarcodeType) &&
        (selectedBranch === '' || barcode.branchCode === selectedBranch) &&
        (selectedUnit === '' || barcode.barcodeUnit === selectedUnit) &&
        (selectedMasterType === '' || 
         (selectedMasterType === 'MASTER' && barcode.isMasterBarcode) ||
         (selectedMasterType === 'SUB' && !barcode.isMasterBarcode))
      );
    });
    setFilteredBarcodes(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedBarcodeType, selectedBranch, selectedUnit, selectedMasterType, barcodes]);

  // StockListPage'deki gibi validateForm
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((formData.barcodeCode || '').trim())) errors.barcodeCode = 'Barkod kodu gereklidir';
    if (!((formData.stockCode || '').trim())) errors.stockCode = 'Stok kodu gereklidir';
    if (!formData.barcodeType || !formData.barcodeType.trim()) errors.barcodeType = 'Barkod tipi seçilmelidir';
    if (!formData.barcodeUnit || !formData.barcodeUnit.trim()) errors.barcodeUnit = 'Birim seçilmelidir';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Utility functions
  const getBarcodeTypeColor = (type: string) => {
    const colorMap: { [key: string]: string } = {
      'EAN13': 'text-blue-600',
      'CODE128': 'text-green-600',
      'QR': 'text-purple-600'
    };
    return colorMap[type] || 'text-gray-600';
  };

  const getBarcodeTypeIcon = (type: string) => {
    switch (type) {
      case 'EAN13': return <BarChart3 className="w-4 h-4" />;
      case 'CODE128': return <Hash className="w-4 h-4" />;
      case 'QR': return <Package className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getMasterBarcodeColor = (isMaster: boolean): string => {
    return isMaster ? 'text-green-600' : 'text-yellow-600';
  };

  // StockListPage'deki gibi handleSubmit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 Form gönderimi başladı...');
    console.log('📋 Ham formData:', formData);
    console.log('👤 User bilgileri:', user);
    
    if (!validateForm()) {
      console.error('❌ Form validasyon hatası:', formErrors);
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    // stockCardId artık zorunlu değil, formData'dan alınacak
    if (!formData.stockCode) {
      console.error('❌ Stok kodu eksik');
      showNotification('error', 'Lütfen stok kodu girin!');
      return;
    }

    setIsLoading(true);
    
    try {
      const cleanedData = {
        ...formData,
        // stockCode artık formData'dan geliyor
      };

      // stockCode -> stockCardId resolve (UUID lazım)
      let resolvedStockCardId = cleanedData.stockCardId;
      if (!resolvedStockCardId) {
        const stockRes = await getStockCardByCode(cleanedData.stockCode, user?.companyId);
        if (!stockRes.ok || !stockRes.data) {
          showNotification('error', stockRes.message || 'Stok kodu bulunamadı. Lütfen geçerli bir stok kodu girin.');
          return;
        }
        resolvedStockCardId = stockRes.data.stockId;
      }

      const dto = mapFormDataToBarcodeDto(cleanedData, user, barcodeCardSubMenuId, resolvedStockCardId);
      console.log('📦 Backend\'e gönderilecek DTO:', dto);
      
      if (editingBarcode) {
        const result = await updateBarcodeCard(editingBarcode.id, dto, user?.companyId, user?.id);
        if (result.ok) {
          const mapped = mapBarcodeDtoToStockBarcode(result.data);
          setBarcodes(prev => prev.map(b => b.id === editingBarcode.id ? mapped : b));
          showNotification('success', 'Barkod güncellendi');
      } else {
          showNotification('error', result.message || 'Güncelleme başarısız');
        }
      } else {
        console.log('➕ Yeni barkod ekleme işlemi başlatılıyor...');
        const result = await createBarcodeCard(dto, user?.companyId, user?.id);
        console.log('📥 API Response:', result);
        
        if (result.ok) {
          const mapped = mapBarcodeDtoToStockBarcode(result.data);
          setBarcodes(prev => [mapped, ...prev]);
          showNotification('success', 'Yeni barkod eklendi');
        } else {
          console.error('❌ API çağrısı başarısız:', result);
          showNotification('error', result.message || 'Oluşturma başarısız');
        }
      }
      
      resetForm();
    } catch (error) {
      console.error('API isteği sırasında hata oluştu:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (barcode: StockBarcodeResponse) => {
    setMainMenuId(barcode.mainMenuId || '');
    setSubMenuId(barcode.menuId || '');
    setEditingBarcode(barcode);
    setFormData({
      barcodeCode: barcode.barcodeCode,
      stockCode: barcode.stockCode,
      barcodeType: barcode.barcodeType,
      barcodeUnit: barcode.barcodeUnit,
      isMasterBarcode: barcode.isMasterBarcode,
      stockCardId: barcode.stockCardId,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const barcodeExists = barcodes.find(b => b.id === id);
    if (!barcodeExists) {
      showNotification('error', 'Bu barkod zaten silinmiş veya bulunamıyor');
      setBarcodes(prev => prev.filter(b => b.id !== id));
      return;
    }

    if (window.confirm(`"${barcodeExists.barcodeCode}" barkodunu silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteBarcodeCard(id);
        if (result.ok) {
        setBarcodes(prev => prev.filter(b => b.id !== id));
          showNotification('success', `"${barcodeExists.barcodeCode}" barkodu silindi`);
        } else {
          if (result.status === 404 || result.message?.includes('bulunamadı')) {
            showNotification('error', 'Bu barkod zaten silinmiş');
            setBarcodes(prev => prev.filter(b => b.id !== id));
          } else if (result.status === 500) {
            showNotification('error', 'Sunucu hatası: ' + (result.message || 'Silme işlemi başarısız'));
          } else {
            showNotification('error', result.message || 'Silme işlemi başarısız');
          }
        }
      } catch (error) {
        console.error('Delete API hatası:', error);
        const errorMessage = (error as Error)?.message || 'Bilinmeyen hata';
        
        if (errorMessage.includes('404') || errorMessage.includes('bulunamadı')) {
          showNotification('error', 'Bu barkod zaten silinmiş');
          setBarcodes(prev => prev.filter(b => b.id !== id));
        } else {
          showNotification('error', 'Silme işlemi sırasında hata: ' + errorMessage);
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = useCallback(() => {
    setFormData({
      barcodeCode: '',
      stockCode: '', // Artık boş başlayacak
      barcodeType: 'EAN13',
      barcodeUnit: 'ADET',
      isMasterBarcode: false,
      stockCardId: undefined,
    });
    setFormErrors({});
    setEditingBarcode(null);
    setIsModalOpen(false);
  }, []);

  const handleAddNew = () => {
    setMainMenuId('');
    setSubMenuId('');
    setIsModalOpen(true);
  };

  const exportData = () => {
    const csvContent = [
      ['Barkod Kodu', 'Stok Kodu', 'Barkod Tipi', 'Birim', 'Ana Barkod', 'Şube', 'Şirket', 'Oluşturma Tarihi'],
      ...filteredBarcodes.map(b => [
        b.barcodeCode,
        b.stockCode,
        b.barcodeType,
        b.barcodeUnit,
        b.isMasterBarcode ? 'Evet' : 'Hayır',
        b.branchCode,
        b.companyCode,
        new Date(b.createdAt).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_barkod_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  React.useEffect(() => {
    if (!isModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        resetForm();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isModalOpen, resetForm]);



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
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Barkod Yönetimi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok barkodlarını merkezi olarak yönetin ve takip edin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                  }`}
                >
                  Kart Görünümü
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                  }`}
                >
                  Tablo Görünümü
                </button>
              </div>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV İndir
              </button>
              <button
                onClick={handleAddNew}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Barkod
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Package className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Toplam Barkod</p>
                <p className="text-lg font-semibold text-gray-900">{barcodes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <TrendingUp className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Ana Barkod</p>
                <p className="text-lg font-semibold text-gray-900">
                  {barcodes.filter(b => b.isMasterBarcode).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Hash className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Alt Barkod</p>
                <p className="text-lg font-semibold text-gray-900">
                  {barcodes.filter(b => !b.isMasterBarcode).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Building2 className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Aktif Şubeler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(barcodes.map(b => b.branchCode)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <BarChart3 className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Barkod Tipleri</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(barcodes.map(b => b.barcodeType)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Barkod veya stok kodu ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
            <select
              value={selectedBarcodeType}
              onChange={(e) => setSelectedBarcodeType(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Barkod Tipleri</option>
              <option value="EAN13">EAN13</option>
              <option value="CODE128">CODE128</option>
              <option value="QR">QR Code</option>
            </select>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Birimler</option>
              <option value="ADET">Adet</option>
              <option value="KG">Kg</option>
              <option value="LITRE">Litre</option>
              <option value="METRE">Metre</option>
            </select>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Şubeler</option>
              <option value="BR001">Şube 001</option>
              <option value="BR002">Şube 002</option>
              <option value="BR003">Şube 003</option>
            </select>
            <select
              value={selectedMasterType}
              onChange={(e) => setSelectedMasterType(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Barkod Türleri</option>
              <option value="MASTER">Ana Barkod</option>
              <option value="SUB">Alt Barkod</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredBarcodes.length} barkod listeleniyor
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
              {currentItems.map((barcode) => (
                <div key={barcode.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <div className="p-1.5 bg-gray-100 rounded-lg">
                        {getBarcodeTypeIcon(barcode.barcodeType)}
                      </div>
                      <span className={`ml-2 text-xs font-medium ${getBarcodeTypeColor(barcode.barcodeType)}`}>
                        {barcode.barcodeType}
                      </span>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(barcode)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(barcode.id)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <h3 className="font-medium text-gray-900 text-sm mb-0.5">{barcode.barcodeCode}</h3>
                    <p className="text-xs text-gray-600 font-mono">{barcode.stockCode}</p>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center text-xs text-gray-600">
                      <Hash className="w-3 h-3 mr-1" />
                      <span>Birim: {barcode.barcodeUnit}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Building2 className="w-3 h-3 mr-1" />
                      <span>Şube: {barcode.branchCode}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Tür:</span>
                      <span className={`text-xs font-medium ${getMasterBarcodeColor(barcode.isMasterBarcode)}`}>
                        {barcode.isMasterBarcode ? 'Ana Barkod' : 'Alt Barkod'}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500">
                    <p className="mt-1">
                      Oluşturulma: {new Date(barcode.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Barkod Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tip & Birim
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Barkod Türü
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
                    {currentItems.map((barcode) => (
                      <tr key={barcode.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-1.5 bg-slate-100 rounded-lg mr-3">
                              {getBarcodeTypeIcon(barcode.barcodeType)}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {barcode.barcodeCode}
                              </div>
                              <div className="text-xs text-gray-500 font-mono">
                                {barcode.stockCode}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <span className={`text-xs font-medium ${getBarcodeTypeColor(barcode.barcodeType)} mb-1`}>
                              {barcode.barcodeType}
                            </span>
                            <div className="text-xs text-gray-500">Birim: {barcode.barcodeUnit}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`text-xs font-medium ${getMasterBarcodeColor(barcode.isMasterBarcode)}`}>
                            {barcode.isMasterBarcode ? 'Ana Barkod' : 'Alt Barkod'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              Şube: {barcode.branchCode}
                            </div>
                            <div className="flex items-center">
                              <Hash className="w-3 h-3 mr-1 text-gray-400" />
                              Şirket: {barcode.companyCode}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div>{new Date(barcode.createdAt).toLocaleDateString('tr-TR')}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {barcode.createdUserId}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(barcode)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 mr-2 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(barcode.id)}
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
          <div className="bg-white rounded-lg shadow-sm px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredBarcodes.length)}</span> arası, 
                toplam <span className="font-medium">{filteredBarcodes.length}</span> barkod gösteriliyor
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 border border-gray-300 rounded-md text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-xs text-gray-700">
                  Sayfa {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 border border-gray-300 rounded-md text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* StockListPage'deki gibi Modal */}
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
                    {editingBarcode ? 'Barkod Düzenle' : 'Yeni Barkod'}
                  </h3>
                  <button
                    onClick={resetForm}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="px-6 py-6 max-h-[100vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Barcode Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Package className="w-4 h-4 mr-2" />
                      Barkod Bilgileri
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Barkod Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Barkod Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.barcodeCode || ''}
                          onChange={(e) => setFormData({...formData, barcodeCode: e.target.value})}
                          placeholder="8690123456789"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.barcodeCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.barcodeCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.barcodeCode}
                          </div>
                        )}
                      </div>

                      {/* Stok Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.stockCode || ''}
                          onChange={(e) => setFormData({...formData, stockCode: e.target.value})}
                          placeholder="stk-001"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.stockCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockCode}
                          </div>
                        )}
                      </div>

                      {/* Barkod Tipi */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Barkod Tipi <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.barcodeType}
                          onChange={(e) => setFormData({...formData, barcodeType: e.target.value})}
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.barcodeType ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        >
                          <option value="">Barkod Tipi Seçiniz</option>
                          {barcodeTypes.map(barcodeType => (
                            <option key={barcodeType.barcodeTypeId} value={barcodeType.barcodeTypeId}>
                              {barcodeType.barcodeTypeName}
                            </option>
                          ))}
                        </select>
                        {formErrors.barcodeType && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.barcodeType}
                          </div>
                        )}
                      </div>

                      {/* Birim */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Birim <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.barcodeUnit}
                          onChange={(e) => setFormData({...formData, barcodeUnit: e.target.value})}
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.barcodeUnit ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        >
                          <option value="">Birim Seçiniz</option>
                          {units.map(unit => (
                            <option key={unit.unitId} value={unit.unitId}>
                              {unit.unitName}
                            </option>
                          ))}
                        </select>
                        {formErrors.barcodeUnit && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.barcodeUnit}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Master Barcode Setting */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Package className="w-4 h-4 mr-2" />
                      Barkod Türü
                    </h4>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="isMasterBarcode"
                        checked={formData.isMasterBarcode}
                        onChange={(e) => setFormData({...formData, isMasterBarcode: e.target.checked})}
                        disabled={isLoading}
                        className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                      />
                      <label htmlFor="isMasterBarcode" className="ml-2 block text-sm text-gray-900">
                        Ana Barkod olarak işaretle
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Ana barkod, bu stok için birincil barkod kodu olacaktır.
                    </p>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isLoading}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-6 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                  >
                    {isLoading && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    <Save className="w-4 h-4 mr-2" />
                    {editingBarcode ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredBarcodes.length === 0 && !isLoading && (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="text-gray-400 mb-4">
              <Package className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-base font-medium text-gray-900 mb-2">Hiç barkod bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-4">
              {searchTerm || selectedBarcodeType || selectedBranch || selectedUnit || selectedMasterType
                ? 'Arama kriterlerinizi değiştirmeyi deneyin.'
                : 'Başlamak için ilk barkodunuzu oluşturun.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              Yeni Barkod Ekle
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default StockBarcodeManagement;