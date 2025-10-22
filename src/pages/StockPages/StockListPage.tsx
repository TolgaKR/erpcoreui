import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2, Package,
  Building2, Calculator, Download, AlertCircle, CheckCircle, 
  X, Save, Users, TrendingUp, History, Barcode, DollarSign, RefreshCw
} from 'lucide-react';
import { getAllStockCards, createStockCard, updateStockCard, deleteStockCard } from '../../services/stockService';
import { getAllUnits } from '../../services/unitService';
import { getAllStockTypes } from '../../services/stockTypeService';
import { getAllTaxes } from '../../services/taxService';
import { getAllBarcodeTypes } from '../../services/barcodeTypeService';
import { StockCategoryService } from '../../services/stockCategoryService';
import { getAllStockMainGroups } from '../../services/stockMainGroupService';
import { getStockSubMainGroupsByMainGroupId } from '../../services/stockSubMainGroupService';
import { getStockPriceListsByCompanyId } from '../../services/stockPriceListService';

import { StockCardResponseDto, StockCardRequestDto, BarcodeCardRequestDto } from '../../types/stock';
import { StockPriceDefRequestDto, StockPriceDefResponseDto } from '../../types/stockPriceDef';
import { UnitResponseDto } from '../../types/unit';
import { StockTypeResponseDto } from '../../types/stockType';
import { TaxResponseDto } from '../../types/tax';
import { BarcodeTypeResponseDto } from '../../types/barcodetype';
import { StockCategoryResponseDto } from '../../types/stockCategory';
import { StockMainGroupResponseDto } from '../../types/stockMainGroup';
import { StockSubMainGroupResponseDto } from '../../types/stockSubMainGroup';
import { StockPriceListResponseDto } from '../../types/stockPriceList';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/useSidebar';
import { getAllSubMenus } from '../../services/subMenuService';
import { useMenu } from '../../context/MenuContext';
import SearchableSelect from '../../components/form/SearchableSelect';

interface FormErrors {
  [key: string]: string;
}

const StockList: React.FC = () => {
  const [stocks, setStocks] = useState<StockCardResponseDto[]>([]);
  const [filteredStocks, setFilteredStocks] = useState<StockCardResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<StockCardResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [barcodeTypes, setBarcodeTypes] = useState<BarcodeTypeResponseDto[]>([]);
  const [categories, setCategories] = useState<StockCategoryResponseDto[]>([]);
  const [mainGroups, setMainGroups] = useState<StockMainGroupResponseDto[]>([]);
  const [subMainGroups, setSubMainGroups] = useState<StockSubMainGroupResponseDto[]>([]);
  const [priceLists, setPriceLists] = useState<StockPriceListResponseDto[]>([]);

  const { user } = useAuth();
  const { activeSubMenuId } = useSidebar();
  const [stockCardSubMenuId, setStockCardSubMenuId] = useState<string | null>(null);

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [stockTypes, setStockTypes] = useState<StockTypeResponseDto[]>([]);

  const initialFormData: StockCardRequestDto = {
    stockCode: '',
    stockName: '',
    stockTaxRate: 18,
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || '',
    subMenuId: stockCardSubMenuId || undefined,
    stockTypeId: '',
    unitId: '',
    mainGroupId: undefined,
    subMainGroupId: undefined,
    categoryId: undefined,
    barcodes: [],
    priceDefinitions: []
  };
  const [formData, setFormData] = useState<StockCardRequestDto>(initialFormData);

  const { setMainMenuId, setSubMenuId } = useMenu();


  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchStockCards = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) {
      console.warn('⚠️ User bilgileri eksik - companyId veya branchId yok');
      showNotification('error', 'Kullanıcı bilgileri eksik. Lütfen tekrar giriş yapın.');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔄 Stok kartları çekiliyor...', {
        companyId: user.companyId,
        branchId: user.branchId
      });
      
      const result = await getAllStockCards(user.companyId, user.branchId);
      
      if (result.ok) {
        console.log('✅ Stok kartları başarıyla alındı:', result.data.length, 'adet');
        console.log('🔍 İlk stok kartı örneği:', result.data[0]);
        setStocks(result.data.map(stock => ({
          ...stock,
          stockTypeId: stock.stockTypeId || '',
          unitId: stock.unitId || ''
        })));
        showNotification('success', `${result.data.length} stok kartı yüklendi`);
      } else {
        console.error('❌ Stok kartları alınamadı:', {
          status: result.status,
          message: result.message
        });
        
        if (result.status === 0) {
          showNotification('error', 'Backend sunucusuna bağlanılamıyor. http://localhost:8082 çalışıyor mu?');
        } else {
          showNotification('error', result.message || 'Stok kartları yüklenemedi');
        }
      }
    } catch (error) {
      console.error('💥 Stok kartları fetch hatası:', error);
      showNotification('error', 'Stok kartları yüklenirken beklenmeyen hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId, user?.branchId, showNotification]);

  // Sayfa yüklendiğinde stok kartları çek
  useEffect(() => {
    fetchStockCards();
  }, [fetchStockCards]);

  useEffect(() => {
    const filtered = stocks.filter(stock => {
      return (
        (stock.stockName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         stock.stockCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (stock.barcodes && stock.barcodes.some((b) => (b.barcodeValue || '').toLowerCase().includes(searchTerm.toLowerCase())))) &&
        (selectedType === '' || stock.stockTypeId === selectedType) &&
        (selectedUnit === '' || stock.unitId === selectedUnit) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && stock.isActive) ||
         (selectedStatus === 'INACTIVE' && !stock.isActive))
      );
    });
    setFilteredStocks(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedType, selectedUnit, selectedStatus, stocks]);

  useEffect(() => {
    const fetchUnits = async () => {
      if (!user?.companyId) return; // companyId yoksa API çağrısı yapma
      const result = await getAllUnits(user.companyId);
      if (result.ok) {
        console.log('🔍 Units API Response:', result.data);
        setUnits(result.data);
        // İlk birimi default olarak seç (sadece boşsa)
        if (result.data.length > 0) {
          console.log('✅ İlk birim seçiliyor:', result.data[0]);
          setFormData(prev => ({
            ...prev,
            unitId: prev.unitId || result.data[0].unitId
          }));
        }
      } else {
        console.error('❌ Units API hatası:', result);
      }
    };
    fetchUnits();
  }, [user?.companyId]);

  useEffect(() => {
    const fetchStockTypes = async () => {
      if (!user?.companyId) return; // companyId yoksa API çağrısı yapma
      const result = await getAllStockTypes(user.companyId);
      if (result.ok) {
        console.log('🔍 StockTypes API Response:', result.data);
        setStockTypes(result.data);
        // İlk stok tipini default olarak seç (sadece boşsa)
        if (result.data.length > 0) {
          console.log('✅ İlk stok tipi seçiliyor:', result.data[0]);
          setFormData(prev => ({
            ...prev,
            stockTypeId: prev.stockTypeId || result.data[0].stockTypeId
          }));
        }
      } else {
        console.error('❌ StockTypes API hatası:', result);
      }
    };
    fetchStockTypes();
  }, [user?.companyId]);

  useEffect(() => {
    const fetchTaxes = async () => {
      if (!user?.companyId) return; // companyId yoksa API çağrısı yapma
      const result = await getAllTaxes(user.companyId);
      if (result.ok) {
        setTaxes(result.data);
        // Set default tax if available
        if (result.data.length > 0) {
          setFormData(prev => ({
            ...prev,
            stockTaxRate: prev.stockTaxRate || result.data[0].taxRate // Assuming taxRate is a number
          }));
        }
      }
    };
    fetchTaxes();
  }, [user?.companyId]);


  useEffect(() => {
    const fetchBarcodeTypes = async () => {
      if (!user?.companyId) return; 
      const result = await getAllBarcodeTypes(user.companyId);
      if (result.ok) {
        setBarcodeTypes(result.data);
      }
    };
    fetchBarcodeTypes();
  }, [user?.companyId]);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!user?.companyId) return; // companyId yoksa API çağrısı yapma
      try {
        const data = await StockCategoryService.getAllStockCategories(user.companyId);
        setCategories(data);
      } catch (error) {
        console.error('Error fetching stock categories:', error);
      }
    };
    fetchCategories();
  }, [user?.companyId]);

  useEffect(() => {
    const fetchStockPriceLists = async () => {
      if (!user?.companyId) {
        console.warn('⚠️ User companyId eksik, fiyat listeleri çekilemiyor');
        return;
      }
      
      console.log('🔄 Fiyat listeleri çekiliyor...', { 
        companyId: user.companyId,
        endpoint: `/api/stock/price-lists/by-company/${user.companyId}`
      });
      
      try {
        const result = await getStockPriceListsByCompanyId(user.companyId);
        console.log('📡 API Response:', result);
        
        if (result.ok) {
          setPriceLists(result.data);
          console.log('✅ Fiyat listeleri yüklendi:', result.data.length, 'adet');
          console.log('📋 İlk fiyat listesi:', result.data[0]);
          
          if (result.data.length === 0) {
            showNotification('error', 'Bu şirket için tanımlı fiyat listesi bulunamadı');
          } else {
            showNotification('success', `${result.data.length} fiyat listesi yüklendi`);
          }
        } else {
          console.error('❌ StockPriceLists API hatası:', {
            status: result.status,
            message: result.message || 'Bilinmeyen Hata' // Hata mesajı yoksa varsayılan değer
          });
          showNotification('error', result.message || 'Fiyat listeleri yüklenemedi');
        }
      } catch (error) {
        console.error('💥 Fiyat listeleri fetch hatası:', error);
        showNotification('error', 'Fiyat listeleri yüklenirken beklenmeyen hata oluştu');
      }
    };
    fetchStockPriceLists();
  }, [user?.companyId, showNotification]);

  // Ana grup listesini çek
  useEffect(() => {
    const fetchMainGroups = async () => {
      if (!user?.companyId) return; // companyId yoksa API çağrısı yapma
      const result = await getAllStockMainGroups(user.companyId);
      if (result.ok) {
        setMainGroups(result.data);
        // İlk ana grubu default olarak seç (sadece boşsa)
        if (result.data.length > 0) {
          setFormData(prev => ({
            ...prev,
            mainGroupId: prev.mainGroupId || result.data[0].mainGroupId
          }));
        }
      }
    };
    fetchMainGroups();
  }, [user?.companyId]);

  // Backend'den "Stok Kartı" sub menü ID'sini çek
  useEffect(() => {
    const fetchStockCardSubMenuId = async () => {
      if (!user?.companyId) return; // companyId yoksa API çağrısı yapma
      const result = await getAllSubMenus(user.companyId);
      if (result.ok) {
        // "Stok Kartı" menüsünü bul
        const stockCardMenu = result.data.find(menu => 
          menu.subMenuName.toLowerCase().includes('stok') && menu.subMenuName.toLowerCase().includes('kart')
        );
        if (stockCardMenu) {
          setStockCardSubMenuId(stockCardMenu.subMenuId);
          console.log('Stok Kartı SubMenu ID:', stockCardMenu.subMenuId);
        }
      }
    };
    fetchStockCardSubMenuId();
  }, [user?.companyId]);

  // Seçili ana grup değişince alt ana grup listesini çek
  useEffect(() => {
    if (!user?.companyId || !(formData.mainGroupId || '').trim()) {
      // Ana grup seçilmemişse alt ana grupları temizle
      setSubMainGroups([]);
      setFormData(prev => ({
        ...prev,
        subMainGroupId: undefined
      }));
      return;
    }
    
    const fetchSubMainGroups = async () => {
      console.log('🔄 Alt ana gruplar çekiliyor...', { 
        mainGroupId: formData.mainGroupId, 
        companyId: user.companyId 
      });
      
      const result = await getStockSubMainGroupsByMainGroupId(formData.mainGroupId || '', user.companyId);
      
      console.log('📡 Alt ana grup API sonucu:', result);
      
      if (result.ok) {
        console.log('✅ Alt ana gruplar alındı:', result.data.length, 'adet');
        console.log('📋 İlk alt ana grup örneği:', result.data[0]);
        
        setSubMainGroups(result.data);
        
        // Ana grup değişince alt ana grup seçimini sıfırla ve ilk alt ana grubu seç
        if (result.data.length > 0) {
          console.log('🎯 İlk alt ana grup seçiliyor:', result.data[0].subMainGroupId);
          setFormData(prev => ({
            ...prev,
            subMainGroupId: result.data[0].subMainGroupId // Her zaman ilk alt ana grubu seç
          }));
        } else {
          console.warn('⚠️ Bu ana grup için alt ana grup bulunamadı');
          setFormData(prev => ({
            ...prev,
            subMainGroupId: undefined
          }));
        }
      } else {
        console.error('❌ Alt ana gruplar alınamadı:', {
          status: result.status,
          message: result.message
        });
        setSubMainGroups([]);
        setFormData(prev => ({
          ...prev,
          subMainGroupId: undefined
        }));
      }
    };
    fetchSubMainGroups();
  }, [formData.mainGroupId, user?.companyId]);

  // Modal açıldığında formData'ya user'dan companyId ve branchId setle
  useEffect(() => {
    if (isModalOpen && user) {
      console.log('🔄 Modal açıldı, form data güncelleniyor...');
      console.log('👤 User bilgileri:', { companyId: user.companyId, branchId: user.branchId });
      
      setFormData(prev => ({
        ...prev,
        companyId: user.companyId || '',
        branchId: user.branchId || '',
        subMenuId: stockCardSubMenuId || activeSubMenuId || undefined // Backend'den gelen gerçek ID'yi kullan
      }));
    }
  }, [isModalOpen, user, activeSubMenuId, stockCardSubMenuId]); // formData'yı kaldırdık!

  const totalPages = Math.ceil(filteredStocks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredStocks.slice(startIndex, endIndex);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((formData.stockCode || '').trim())) errors.stockCode = 'Stok kodu gereklidir';
    if (!((formData.stockName || '').trim())) errors.stockName = 'Stok adı gereklidir';
    if (formData.stockTaxRate === null || isNaN(formData.stockTaxRate)) errors.stockTaxRate = 'Vergi oranı gereklidir';
    if (!formData.stockTypeId || !formData.stockTypeId.trim()) errors.stockTypeId = 'Stok tipi gereklidir';
    if (!formData.unitId || !formData.unitId.trim()) errors.unitId = 'Birim gereklidir';
    if (!formData.mainGroupId || formData.mainGroupId.trim() === '') errors.mainGroupId = 'Ana grup gereklidir';
    if (!formData.subMainGroupId || formData.subMainGroupId.trim() === '') errors.subMainGroupId = 'Alt ana grup gereklidir';
    
    // Kritik ID'leri kontrol et
    if (!formData.companyId || !formData.companyId.trim()) errors.companyId = 'Company ID eksik';
    if (!formData.branchId || !formData.branchId.trim()) errors.branchId = 'Branch ID eksik';

    if (formData.barcodes && formData.barcodes.length > 0) {
      formData.barcodes.forEach((barcode: BarcodeCardRequestDto, index: number) => {
        // Eğer barkod girilmişse, türü de zorunlu
        if ((barcode.barcodeValue || '').trim() !== '') {
          if (!barcode.barcodeTypeId || barcode.barcodeTypeId.trim() === '') {
            errors[`barcode_type_${index}`] = 'Barkod türü seçiniz';
          }
        }
        // Eğer barkod türü seçilmişse, barkod da zorunlu
        if (barcode.barcodeTypeId && barcode.barcodeTypeId.trim() !== '') {
          if ((barcode.barcodeValue || '').trim() === '') {
            errors[`barcode_${index}`] = 'Barkod numarası girin';
          }
        }
      });
    }

    if (formData.priceDefinitions && formData.priceDefinitions.length > 0) {
      formData.priceDefinitions.forEach((priceDefinition: StockPriceDefRequestDto, index: number) => {
        if (priceDefinition.stockPrice <= 0) {
          errors[`price_${index}`] = 'Fiyat 0\'dan büyük olmalıdır';
        }
        // unitId kontrolü ekle
        const unitId = priceDefinition.unitId || formData.unitId;
        if (!unitId || unitId.trim() === '') {
          errors[`price_unit_${index}`] = 'Birim seçimi gereklidir';
        }
      });
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };


  const getTypeLabel = useCallback((stock: StockCardResponseDto) => {
    // Önce isim varsa onu kullan, yoksa ID'den çevir
    if (stock.stockTypeName) {
      return stock.stockTypeName;
    }
    
    // StockTypes listesinden bul
    const stockType = stockTypes.find(type => type.stockTypeId === stock.stockTypeId);
    if (stockType) {
      return stockType.stockTypeName;
    }
    
    // Fallback olarak hardcoded mapping
    const typeMap: { [key: string]: string } = {
      'PRODUCT': 'Ürün',
      'MATERIAL': 'Malzeme',
      'SERVICE': 'Hizmet',
      'SEMI_PRODUCT': 'Yarı Mamul'
    };
    return typeMap[stock.stockTypeId as keyof typeof typeMap] || stock.stockTypeId;
  }, [stockTypes]);

  const getUnitLabel = useCallback((stock: StockCardResponseDto) => {
    // Önce isim varsa onu kullan, yoksa ID'den çevir
    if (stock.unitName) {
      return stock.unitName;
    }
    
    // Units listesinden bul
    const unit = units.find(u => u.unitId === stock.unitId);
    if (unit) {
      return unit.unitName;
    }
    
    // Fallback olarak ID'yi döndür
    return stock.unitId;
  }, [units]);

  const getTypeColor = useCallback((stockTypeId: string) => {
    const colorMap: { [key: string]: string } = {
      'PRODUCT': 'bg-slate-100 text-slate-700 border-slate-200',
      'MATERIAL': 'bg-blue-100 text-blue-700 border-blue-200',
      'SERVICE': 'bg-green-100 text-green-700 border-green-200',
      'SEMI_PRODUCT': 'bg-yellow-100 text-yellow-700 border-yellow-200'
    };
    return colorMap[stockTypeId] || 'bg-gray-100 text-gray-700 border-gray-200';
  }, []);

  const getTypeIcon = useCallback((stockTypeId: string) => {
    switch (stockTypeId) {
      case 'PRODUCT': return <Package className="w-3 h-3" />;
      case 'MATERIAL': return <Package className="w-3 h-3" />;
      case 'SERVICE': return <Users className="w-3 h-3" />;
      case 'SEMI_PRODUCT': return <TrendingUp className="w-3 h-3" />;
      default: return <Package className="w-3 h-3" />;
    }
  }, []);

  const getStatusColor = useCallback((isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  }, []);

  const getPriceTypeLabel = useCallback((type: string) => {
    const typeMap: { [key: string]: string } = {
      'SALE': 'Satış',
      'PURCHASE': 'Alış',
      'LIST': 'Liste'
    };
    return typeMap[type] || type;
  }, []);

  const addBarcode = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (barcodeTypes.length === 0) {
      showNotification('error', 'Önce barkod tipi tanımlamalısınız.');
      return;
    }
    // İlk mevcut barkod türünü default olarak seç
    const defaultBarcodeTypeId = barcodeTypes.length > 0 ? barcodeTypes[0].barcodeTypeId : '';
    
    setFormData(prev => ({
      ...prev,
      barcodes: [...(prev.barcodes || []), { 
        barcodeValue: '', 
        barcodeTypeId: defaultBarcodeTypeId, 
        isDefault: (prev.barcodes || []).length === 0, // İlk barkod default olsun
        barcodeMaster: false,
        barcodeOrder: 1,
        isActive: true,
        companyId: user?.companyId || '',
        branchId: user?.branchId || '',
        subMenuId: stockCardSubMenuId || undefined,
        unitId: (units.length > 0 ? units[0].unitId : ''),
        stockCardId: '',
        barcodeStockCode: prev.stockCode // barcodeStockCode eklendi
      }]
    }));
  };

  const updateBarcode = (index: number, field: keyof BarcodeCardRequestDto, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      barcodes: (prev.barcodes || []).map((b: BarcodeCardRequestDto, i: number) => i === index ? { ...b, [field]: value } : b)
    }));
  };

  const addPrice = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Önce birim seçilmiş mi kontrol et
    if (!formData.unitId && units.length === 0) {
      showNotification('error', 'Önce birim bilgisi yüklenmelidir.');
      return;
    }
    
    if (!formData.unitId && units.length > 0) {
      showNotification('error', 'Önce stok için birim seçiniz.');
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      priceDefinitions: [...(prev.priceDefinitions || []), { 
        price: 0, 
        currency: 'TRY', 
        priceType: 'SALE', 
        isDefault: (prev.priceDefinitions || []).length === 0, // İlk fiyat default olsun
        priceListId: (priceLists.length > 0 ? priceLists[0].stockPriceListId : undefined), // Dynamically set priceListId
        stockPrice: 0,
        priceOrder: 1,
        isActive: true,
        companyId: user?.companyId || '',
        branchId: user?.branchId || '',
        subMenuId: stockCardSubMenuId || undefined,
        unitId: prev.unitId || (units.length > 0 ? units[0].unitId : ''), // Use form's unitId first, then fallback
        stockCardId: ''
      }]
    }));
  };

  const updatePrice = (index: number, field: keyof StockPriceDefRequestDto, value: number | string) => {
    setFormData(prev => ({
      ...prev,
      priceDefinitions: (prev.priceDefinitions || []).map((p: StockPriceDefRequestDto, i) => i === index ? { ...p, [field]: value } : p)
    }));
  };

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

    // PriceLists yüklenmemiş uyarısı (kayıt yapılabilir ama priceListId null olur)
    if (priceLists.length === 0) {
      console.warn('⚠️ PriceLists yüklenmemiş - priceListId null olarak gönderilecek');
    }

    setIsLoading(true);
    
    try {
      // companyId ve branchId'yi user'dan zorunlu olarak setle
      const cleanedData = {
        ...formData,
        companyId: user?.companyId || '',
        branchId: user?.branchId || '',
        mainGroupId: (formData.mainGroupId === '' || formData.mainGroupId === null) ? undefined : formData.mainGroupId,
        subMainGroupId: (formData.subMainGroupId === '' || formData.subMainGroupId === null) ? undefined : formData.subMainGroupId,
        categoryId: (formData.categoryId === '' || formData.categoryId === null) ? undefined : formData.categoryId,
        // Backend DTO'ya uygun format
        barcodes: (formData.barcodes || [])
          .filter((b: BarcodeCardRequestDto) => (b.barcodeValue || '').trim() !== '' && b.barcodeTypeId && b.barcodeTypeId.trim() !== '')
          .map((b: BarcodeCardRequestDto) => ({
            barcodeValue: (b.barcodeValue || '').trim(),
            barcodeStockCode: formData.stockCode,
            barcodeMaster: b.barcodeMaster || false,
            barcodeOrder: b.barcodeOrder || 1,
            isActive: b.isActive || true,
            barcodeTypeId: (b.barcodeTypeId || '').trim(),
            unitId: b.unitId || formData.unitId,
            companyId: b.companyId || user?.companyId || '',
            branchId: b.branchId || user?.branchId || '',
            stockCardId: b.stockCardId || ''
          })),
        priceDefinitions: (formData.priceDefinitions || [])
          .filter((p: StockPriceDefRequestDto) => p.stockPrice > 0)
          .map((p: StockPriceDefRequestDto, idx) => {
            const unitId = p.unitId || formData.unitId || (units.length > 0 ? units[0].unitId : '');
            return {
              stockPrice: Number(p.stockPrice),
              priceOrder: p.priceOrder || idx + 1,
              isActive: p.isActive || true,
              priceListId: p.priceListId,
              unitId: unitId,
              currency: p.currency || 'TRY',
              priceType: p.priceType || 'SALE',
              companyId: p.companyId || user?.companyId || '',
              branchId: p.branchId || user?.branchId || ''
              // stockCardId backend'de otomatik set edilecek
            };
          }),
        stockTaxRate: Number(formData.stockTaxRate) || 0,
        isActive: Boolean(formData.isActive)
      };

      if (editingStock) {
        const result = await updateStockCard(editingStock.stockId, cleanedData as unknown as StockCardRequestDto, user?.companyId, user?.id);
        if (result.ok) {
          setStocks(prev => prev.map(s => s.stockId === editingStock.stockId ? {
            ...result.data,
            stockTypeId: result.data.stockTypeId || '',
            unitId: result.data.unitId || ''
          } : s));
          showNotification('success', 'Stok kartı güncellendi');
        } else {
          showNotification('error', result.message || 'Güncelleme başarısız');
        }
      } else {
        // PriceLists yüklenmemiş uyarısı (kayıt yapılabilir ama priceListId null olur)
        if (priceLists.length === 0) {
          console.warn('⚠️ PriceLists yüklenmemiş - priceListId null olarak gönderilecek');
        }
        // PRICE DEFINITIONS DEBUG - Mapping kontrol
        console.log('💰 PRICE DEBUG - formData.priceDefinitions:', formData.priceDefinitions);
        console.log('💰 PRICE DEBUG - priceLists:', priceLists);
        console.log('💰 PRICE DEBUG - cleanedData.priceDefinitions:', cleanedData.priceDefinitions);
        
        if (cleanedData.priceDefinitions && cleanedData.priceDefinitions.length > 0) {
          console.log('✅ priceDefinitions başarıyla map\'lendi, backend\'e gönderiliyor!');
        } else if (formData.priceDefinitions && formData.priceDefinitions.length > 0) {
          console.warn('⚠️ formData.priceDefinitions dolu ama priceDefinitions boş - mapping problemi!');
        }

        console.log('📦 Backend\'e gönderilecek FULL DATA:', JSON.stringify(cleanedData, null, 2));
        console.log('📦 Stok kartı özet bilgi:', {
          stockCode: cleanedData.stockCode,
          stockName: cleanedData.stockName,
          stockTypeId: cleanedData.stockTypeId,
          unitId: cleanedData.unitId,
          mainGroupId: cleanedData.mainGroupId,
          subMainGroupId: cleanedData.subMainGroupId,
          categoryId: cleanedData.categoryId,
          companyId: cleanedData.companyId,
          branchId: cleanedData.branchId,
          barcodesCount: cleanedData.barcodes?.length || 0,
          priceDefinitionsCount: cleanedData.priceDefinitions?.length || 0
        });

        // Detaylı null kontrolleri
        console.log('🔍 DETAYLI NULL KONTROL:');
        console.log('user:', user);
        console.log('stockCardSubMenuId:', stockCardSubMenuId);
        console.log('activeSubMenuId:', activeSubMenuId);
        console.log('priceLists:', priceLists);
        
        // Barcodes kontrol
        if (cleanedData.barcodes && cleanedData.barcodes.length > 0) {
          console.log('📊 BARCODES DETAY:');
          cleanedData.barcodes.forEach((b: BarcodeCardRequestDto, index: number) => {
            console.log(`Barcode ${index}:`, {
              barcodeValue: b.barcodeValue,
              barcodeTypeId: b.barcodeTypeId,
              unitId: b.unitId,
              companyId: b.companyId,
              branchId: b.branchId,
              subMenuId: b.subMenuId
            });
          });
        }

        // Price definitions kontrol - stok kartı ile birlikte kaydediliyor
        console.log('💰 Fiyatlar stok kartı ile birlikte kaydediliyor:', cleanedData.priceDefinitions?.length || 0, 'adet');
        
        // ZORUNLU ALANLAR NULL KONTROLÜ
        const nullFields = [];
        if (!cleanedData.stockTypeId) nullFields.push('stockTypeId');
        if (!cleanedData.unitId) nullFields.push('unitId');
        if (!cleanedData.companyId) nullFields.push('companyId');
        if (!cleanedData.branchId) nullFields.push('branchId');

        // Price definitions içindeki unitId kontrolü
        if (cleanedData.priceDefinitions && cleanedData.priceDefinitions.length > 0) {
          cleanedData.priceDefinitions.forEach((price, index) => {
            if (!price.unitId) {
              nullFields.push(`priceDefinitions[${index}].unitId`);
            }
          });
        }

        console.log('⚠️ NULL ZORUNLU ALANLAR:', nullFields);
        console.log('📋 Gönderilecek ID değerleri:', {
          stockTypeId: cleanedData.stockTypeId,
          unitId: cleanedData.unitId,
          companyId: cleanedData.companyId,
          branchId: cleanedData.branchId,
          priceDefinitionsUnitIds: cleanedData.priceDefinitions?.map(p => p.unitId) || []
        });
        
        if (nullFields.length > 0) {
          console.error('❌ Null ID\'ler tespit edildi:', nullFields);
          showNotification('error', `Eksik bilgiler: ${nullFields.join(', ')}`);
          return;
        }
        const result = await createStockCard(cleanedData as unknown as StockCardRequestDto, user?.companyId, user?.id);
        if (result.ok) {
          setStocks(prev => [{
            ...result.data,
            stockTypeId: result.data.stockTypeId || '',
            unitId: result.data.unitId || ''
          }, ...prev]);
          
          console.log('✅ Stok kartı başarıyla oluşturuldu:', result.data.stockId);
          
          // Fiyatlar artık stok kartı ile birlikte kaydediliyor
          const priceCount = cleanedData.priceDefinitions?.length || 0;
          if (priceCount > 0) {
            showNotification('success', `Stok kartı ve ${priceCount} fiyat başarıyla kaydedildi`);
          } else {
            showNotification('success', 'Yeni stok kartı eklendi');
          }
        } else {
          console.error('❌ Backend hatası DETAY:', JSON.stringify(result, null, 2));
          console.error('❌ Backend hata mesajı:', result.message);
          console.error('❌ Backend hata status:', result.status);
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

  const handleEdit = (stock: StockCardResponseDto) => {
    setMainMenuId(stock.subMenuId || ''); // mainMenuId yoksa subMenuId kullan
    setSubMenuId(stock.subMenuId || '');
    setEditingStock(stock);
    setFormData({
      stockCode: stock.stockCode,
      stockName: stock.stockName,
      stockTaxRate: stock.stockTaxRate,
      isActive: stock.isActive,
      companyId: stock.companyId || '',
      branchId: stock.branchId || '',
      subMenuId: stock.subMenuId || undefined,
      stockTypeId: stock.stockTypeId || '',
      unitId: stock.unitId || '',
      mainGroupId: stock.mainGroupId || undefined,
      subMainGroupId: stock.subMainGroupId || undefined,
      categoryId: stock.categoryId || undefined,
      barcodes: stock.barcodes || [],
      priceDefinitions: (stock.priceDefinitions || []).map((p: StockPriceDefResponseDto): StockPriceDefRequestDto => ({
        companyId: p.companyId || '',
        branchId: p.branchId || '',
        priceListId: p.priceListId,
        stockCardId: p.stockCardId || '',
        unitId: p.unitId || '',
        priceOrder: p.priceOrder,
        stockPrice: p.stockPrice,
        isActive: p.isActive,
        currency: p.currency,
        priceType: p.priceType
      }))
    });
    setFormErrors({});
    setIsModalOpen(true);
  };



  const handleDelete = async (id: string) => {
    // Önce stok kartının hala listede olup olmadığını kontrol et
    const stockExists = stocks.find(s => s.stockId === id);
    if (!stockExists) {
      showNotification('error', 'Bu stok kartı zaten silinmiş veya bulunamıyor');
      // Listeden kaldır (frontend temizliği)
      setStocks(prev => prev.filter(s => s.stockId !== id));
      return;
    }

    if (window.confirm(`"${stockExists.stockName}" stok kartını silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteStockCard(id, user?.companyId, user?.id);
        if (result.ok) {
          // Başarılı silme
          setStocks(prev => prev.filter(s => s.stockId !== id));
          showNotification('success', `"${stockExists.stockName}" stok kartı silindi`);
        } else {
          // Backend hatası
          if (result.status === 404 || result.message?.includes('bulunamadı')) {
            // 404 hatası - stok kartı zaten silinmiş
            showNotification('error', 'Bu stok kartı zaten silinmiş');
            // Frontend listesinden kaldır
            setStocks(prev => prev.filter(s => s.stockId !== id));
          } else if (result.status === 500) {
            // 500 hatası - backend sorunu
            showNotification('error', 'Sunucu hatası: ' + (result.message || 'Silme işlemi başarısız'));
          } else {
            showNotification('error', result.message || 'Silme işlemi başarısız');
          }
        }
      } catch (error) {
        console.error('Delete API hatası:', error);
        const errorMessage = (error as Error)?.message || 'Bilinmeyen hata';
        
        if (errorMessage.includes('404') || errorMessage.includes('bulunamadı')) {
          showNotification('error', 'Bu stok kartı zaten silinmiş');
          // Frontend listesinden kaldır
          setStocks(prev => prev.filter(s => s.stockId !== id));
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
      stockCode: '',
      stockName: '',
      stockTaxRate: 18,
      isActive: true,
      companyId: user?.companyId || '',
      branchId: user?.branchId || '',
      subMenuId: stockCardSubMenuId || undefined,
      stockTypeId: stockTypes.length > 0 ? stockTypes[0].stockTypeId : '',
      unitId: units.length > 0 ? units[0].unitId : '',
      mainGroupId: mainGroups.length > 0 ? mainGroups[0].mainGroupId : undefined,
      subMainGroupId: undefined, // Ana grup seçilince otomatik dolacak
      categoryId: undefined,
      barcodes: [],
      priceDefinitions: []
    });
    setFormErrors({});
    setEditingStock(null);
    setIsModalOpen(false);
  }, [user, stockCardSubMenuId, stockTypes, units, mainGroups]);

  const exportData = () => {
    const csvContent = [
      ['Stok Kodu', 'Stok Adı', 'Tip', 'Birim', 'KDV Oranı', 'Durum', 'Barkodlar', 'Fiyatlar', 'Oluşturma Tarihi'],
      ...filteredStocks.map(s => [
        s.stockCode,
        s.stockName,
        getTypeLabel(s),
        getUnitLabel(s),
        s.stockTaxRate.toString(),
        s.isActive ? 'Aktif' : 'Pasif',
        s.barcodes?.map(b => b.barcodeValue).join('; ') || '',
        s.priceDefinitions?.map(p => `${p.stockPrice} ${(p.currency || '')} (${getPriceTypeLabel(p.priceType || '')})`).join('; ') || '',
        (s.creationDate ? new Date(s.creationDate).toLocaleDateString('tr-TR') : '')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleShowMovements = (stock: StockCardResponseDto) => {
    alert(`"${stock.stockName}" için stok hareketleri özelliği yakında eklenecek!`);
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

  const handleAddNew = () => {
    setIsModalOpen(true);
  };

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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok kartlarını yönetin</p>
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
                onClick={fetchStockCards}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                title="Listeyi yenile"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={handleAddNew}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Stok
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Package className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{stocks.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {stocks.filter(s => s.isActive).length}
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
                  {stocks.filter(s => !s.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şube</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(stocks.map(s => s.branchId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Calculator className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Tip</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(stocks.map(s => s.stockTypeId)).size}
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
                placeholder="Stok ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Tipler</option>
              {stockTypes.map(type => (
                <option key={type.stockTypeId} value={type.stockTypeId}>
                  {type.stockTypeName}
                </option>
              ))}
            </select>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Birimler</option>
              {units.map(unit => (
                <option key={unit.unitId} value={unit.unitId}>
                  {unit.unitName}
                </option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredStocks.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((stock) => (
              <div key={stock.stockId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className={`p-1 rounded border ${getTypeColor(stock.stockTypeId || '')}`}>
                      {getTypeIcon(stock.stockTypeId || '')}
                    </div>
                    <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium border ${getTypeColor(stock.stockTypeId || '')}`}>
                      {getTypeLabel(stock)}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleShowMovements(stock)}
                      disabled={isLoading}
                      title="Hareketler"
                      className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                    >
                      <History className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleEdit(stock)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(stock.stockId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-xs text-gray-500 font-mono mb-1">{stock.stockCode}</p>
                  <h3 className="font-medium text-gray-900 text-sm leading-tight">{stock.stockName}</h3>
                </div>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center text-xs text-gray-600">
                    <Calculator className="w-3 h-3 mr-1" />
                    <span>%{stock.stockTaxRate}</span>
                  </div>
                  {stock.barcodes && stock.barcodes.length > 0 && (
                    <div className="flex items-center text-xs text-gray-600">
                      <Barcode className="w-3 h-3 mr-1" />
                      <span className="truncate">{stock.barcodes[0].barcodeValue}</span>
                      {stock.barcodes.length > 1 && (
                        <span className="ml-1 text-gray-400">+{stock.barcodes.length - 1}</span>
                      )}
                    </div>
                  )}
                  {stock.priceDefinitions && stock.priceDefinitions.length > 0 && (
                    <div className="flex items-center text-xs text-gray-600">
                      <DollarSign className="w-3 h-3 mr-1" />
                      <span>{stock.priceDefinitions[0].stockPrice} {stock.priceDefinitions[0].currency}</span>
                      {stock.priceDefinitions.length > 1 && (
                        <span className="ml-1 text-gray-400">+{stock.priceDefinitions.length - 1}</span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Durum:</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(stock.isActive)}`}>
                      {stock.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 border-t pt-2">
                  <p>{stock.creationDate ? new Date(stock.creationDate).toLocaleDateString('tr-TR') : ''}</p>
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
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Bilgisi
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tip & Birim
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Barkod & Fiyat
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KDV & Durum
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tarih
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((stock) => (
                    <tr key={stock.stockId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-1 bg-slate-100 rounded mr-3">
                            {getTypeIcon(stock.stockTypeId || '')}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {stock.stockCode}
                            </div>
                            <div className="text-xs text-gray-500">
                              {stock.stockName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getTypeColor(stock.stockTypeId || '')} mb-1`}>
                            {getTypeLabel(stock)}
                          </span>
                                                      <div className="text-xs text-gray-500">{getUnitLabel(stock)}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {stock.barcodes && stock.barcodes.length > 0 && (
                            <div className="flex items-center mb-1 text-xs">
                              <Barcode className="w-3 h-3 mr-1 text-gray-400" />
                              <span className="truncate max-w-20">{stock.barcodes[0].barcodeValue}</span>
                              {stock.barcodes.length > 1 && (
                                <span className="ml-1 text-gray-400">+{stock.barcodes.length - 1}</span>
                              )}
                            </div>
                          )}
                          {stock.priceDefinitions && stock.priceDefinitions.length > 0 && (
                            <div className="flex items-center text-xs text-gray-600">
                              <DollarSign className="w-3 h-3 mr-1 text-gray-400" />
                              <span>{stock.priceDefinitions[0].stockPrice} {stock.priceDefinitions[0].currency}</span>
                              {stock.priceDefinitions.length > 1 && (
                                <span className="ml-1 text-gray-400">+{stock.priceDefinitions.length - 1}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center mb-1 text-xs">
                            <Calculator className="w-3 h-3 mr-1 text-gray-400" />
                            %{stock.stockTaxRate}
                          </div>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(stock.isActive)}`}>
                            {stock.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-xs text-gray-900">
                          <div>{stock.creationDate ? new Date(stock.creationDate).toLocaleDateString('tr-TR') : ''}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleShowMovements(stock)}
                          disabled={isLoading}
                          title="Hareketler"
                          className="text-gray-500 hover:text-gray-700 mr-2 disabled:opacity-50"
                        >
                          <History className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleEdit(stock)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(stock.stockId)}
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
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredStocks.length)}</span> arası, 
                toplam <span className="font-medium">{filteredStocks.length}</span> kayıt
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

        {/* Modal */}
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
                    {editingStock ? 'Stok Kartı Düzenle' : 'Yeni Stok Kartı'}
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
                  {/* Stock Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Package className="w-4 h-4 mr-2" />
                      Temel Bilgiler
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Stok Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.stockName || ''}
                          onChange={(e) => setFormData({...formData, stockName: e.target.value})}
                          placeholder="Ürün adını girin"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.stockName && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockName}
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
                          placeholder="STK001"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.stockCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockCode}
                          </div>
                        )}
                      </div>

                      {/* KDV Oranı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          KDV Oranı <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.stockTaxRate}
                          onChange={(e) => setFormData({...formData, stockTaxRate: Number(e.target.value)})}
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockTaxRate ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        >
                          <option value="">Vergi Oranı Seçiniz</option>
                          {taxes.map(tax => (
                            <option key={tax.taxId} value={tax.taxRate}>{tax.taxName} (%{tax.taxRate})</option>
                          ))}
                        </select>
                        {formErrors.stockTaxRate && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.stockTaxRate}
                          </div>
                        )}
                      </div>

                        {/* Stok Tipi */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Stok Tipi <span className="text-red-500">*</span>
                          </label>
                          <SearchableSelect
                            options={stockTypes.map(type => ({ value: type.stockTypeId, label: type.stockTypeName }))}
                            value={formData.stockTypeId}
                            onChange={val => setFormData({ ...formData, stockTypeId: val })}
                            placeholder="Stok Tipi Seçiniz"
                            helperText="En az 2 harf ile arayabilirsiniz"
                          />
                          {formErrors.stockTypeId && (
                            <div className="flex items-center mt-1 text-xs text-red-600">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              {formErrors.stockTypeId}
                            </div>
                          )}
                        </div>

                      {/* Birim */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Birim <span className="text-red-500">*</span>
                        </label>
                        <SearchableSelect
                          options={units.map(unit => ({ value: unit.unitId, label: unit.unitName }))}
                          value={formData.unitId}
                          onChange={val => setFormData({ ...formData, unitId: val })}
                          placeholder="Birim Seçiniz"
                          helperText="En az 2 harf ile arayabilirsiniz"
                        />
                        {formErrors.unitId && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.unitId}
                          </div>
                        )}
                      </div>

                      {/* Ana Grup */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Ana Grup <span className="text-red-500">*</span>
                        </label>
                        <SearchableSelect
                          options={mainGroups.map(group => ({ value: group.mainGroupId, label: group.mainGroupName }))}
                          value={formData.mainGroupId || ''}
                          onChange={val => setFormData({ ...formData, mainGroupId: val, subMainGroupId: undefined })}
                          placeholder="Ana Grup Seçiniz"
                          helperText="En az 2 harf ile arayabilirsiniz"
                        />
                        {formErrors.mainGroupId && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.mainGroupId}
                          </div>
                        )}
                      </div>

                      {/* Alt Ana Grup */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Alt Ana Grup <span className="text-red-500">*</span>
                        </label>
                        <SearchableSelect
                          options={subMainGroups.map(sub => ({ value: sub.subMainGroupId, label: sub.subMainGroupName }))}
                          value={formData.subMainGroupId || ''}
                          onChange={val => setFormData({ ...formData, subMainGroupId: val })}
                          placeholder="Alt Ana Grup Seçiniz"
                          helperText="En az 2 harf ile arayabilirsiniz"
                          disabled={!formData.mainGroupId}
                        />
                        {formErrors.subMainGroupId && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.subMainGroupId}
                          </div>
                        )}
                      </div>

                      {/* Kategori */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Kategori
                        </label>
                        <SearchableSelect
                          options={categories.map(category => ({ value: category.categoryId, label: category.categoryName }))}
                          value={formData.categoryId || ''}
                          onChange={val => setFormData({ ...formData, categoryId: val })}
                          placeholder="Kategori Seçiniz"
                          helperText="En az 2 harf ile arayabilirsiniz"
                        />
                      </div>

                      {/* Durum */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Durum
                        </label>
                        <select
                          value={formData.isActive ? 'ACTIVE' : 'INACTIVE'}
                          onChange={(e) => setFormData({...formData, isActive: e.target.value === 'ACTIVE'})}
                          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent dark:bg-gray-800 dark:text-gray-100"
                        >
                          <option value="ACTIVE">Aktif</option>
                          <option value="INACTIVE">Pasif</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Barcodes */}
                  <div className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-950 p-4 rounded-lg border border-gray-300 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                        <Barcode className="w-4 h-4 mr-2 text-gray-500" />
                        Barkodlar
                      </h4>
                      <button
                        type="button"
                        onClick={addBarcode}
                        disabled={barcodeTypes.length === 0}
                        className="inline-flex items-center px-3 py-1.5 bg-gray-800 hover:bg-gray-700 dark:bg-gray-200 dark:hover:bg-gray-300 text-white dark:text-gray-800 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={barcodeTypes.length === 0 ? "Barkod türleri yükleniyor..." : "Yeni barkod ekle"}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Barkod Ekle
                      </button>
                    </div>
                    <div className="space-y-3">
                      {(formData.barcodes || []).map((barcode, index) => (
                        <div key={index} className="flex items-center space-x-3 bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={barcode.barcodeValue}
                              onChange={(e) => updateBarcode(index, 'barcodeValue', e.target.value)}
                              placeholder="Barkod numarasını girin"
                              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent ${
                                formErrors[`barcode_${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300'
                              } dark:text-gray-100 dark:bg-gray-800 dark:border-gray-600`}
                            />
                            {formErrors[`barcode_${index}`] && (
                              <div className="flex items-center mt-1 text-xs text-red-600">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                {formErrors[`barcode_${index}`]}
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <select
                              value={barcode.barcodeTypeId}
                              onChange={(e) => updateBarcode(index, 'barcodeTypeId', e.target.value)}
                              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent ${
                                formErrors[`barcode_type_${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300'
                              } dark:text-gray-100 dark:bg-gray-800 dark:border-gray-600`}
                            >
                              <option value="">Barkod Tipi Seçiniz</option>
                              {barcodeTypes.map(type => (
                                <option key={type.barcodeTypeId} value={type.barcodeTypeId}>
                                  {type.barcodeTypeName}
                                </option>
                              ))}
                            </select>
                            {formErrors[`barcode_type_${index}`] && (
                              <div className="flex items-center mt-1 text-xs text-red-600">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                {formErrors[`barcode_type_${index}`]}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                barcodes: (prev.barcodes || []).filter((_, i) => i !== index)
                              }));
                            }}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Prices */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                        <DollarSign className="w-4 h-4 mr-2 text-gray-500" />
                        Fiyat Tanımları
                      </h4>
                      <button
                        type="button"
                        onClick={addPrice}
                        className="inline-flex items-center px-3 py-1.5 bg-slate-600 hover:bg-slate-700 dark:bg-slate-200 dark:hover:bg-slate-300 text-white dark:text-slate-800 rounded-lg text-sm font-medium transition-colors"
                        title="Yeni fiyat ekle"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Fiyat Ekle
                      </button>
                    </div>
                    <div className="space-y-3">
                      {(formData.priceDefinitions || []).map((price, index) => (
                        <div key={index} className="flex items-center space-x-3 bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Fiyat Listesi
                            </label>
                            <select
                              value={price.priceListId || ''}
                              onChange={(e) => updatePrice(index, 'priceListId', e.target.value)}
                              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent dark:text-gray-100 dark:bg-gray-800"
                            >
                              <option value="">Fiyat Listesi Seçiniz</option>
                              {priceLists.map(priceList => (
                                <option key={priceList.stockPriceListId} value={priceList.stockPriceListId}>
                                  {priceList.priceListName} ({priceList.priceListCode})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Fiyat (TRY)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={price.stockPrice || 0}
                              onChange={(e) => updatePrice(index, 'stockPrice', Number(e.target.value))}
                              placeholder="0.00"
                              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent ${
                                formErrors[`price_${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300'
                              } dark:text-gray-100 dark:bg-gray-800 dark:border-gray-600`}
                            />
                            {formErrors[`price_${index}`] && (
                              <div className="flex items-center mt-1 text-xs text-red-600">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                {formErrors[`price_${index}`]}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                priceDefinitions: (prev.priceDefinitions || []).filter((_, i) => i !== index)
                              }));
                            }}
                            className="text-red-600 hover:text-red-800 p-1 mt-5"
                            title="Fiyatı sil"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isLoading}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-700 dark:bg-slate-200 dark:hover:bg-slate-300 text-white dark:text-slate-800 rounded-lg text-sm font-medium disabled:opacity-50 inline-flex items-center"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white dark:border-slate-800 mr-2"></div>
                        {editingStock ? 'Güncelleniyor...' : 'Kaydediliyor...'}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {editingStock ? 'Güncelle' : 'Kaydet'}
                      </>
                    )}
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

export default StockList;
