import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShoppingCart, Trash2, AlertCircle, CheckCircle, DollarSign, CreditCard,
  Plus, Minus, Search, Package, Tag, Calculator, Monitor, Maximize, Minimize, RotateCcw
} from 'lucide-react';
import { 
  getQuickSaleCategoriesByBranch
} from '../../services/quickSaleCategoryService';
import { getQuickSaleProductsByCategory } from '../../services/quickSaleProductService';
import { processQuickSale, processQuickReturn } from '../../services/quickSaleService';
import { getQuickSaleSettings } from '../../services/quickSaleSettingService';
import { getAllStockCards, getStockCardByBarcode } from '../../services/stockService';
import { CurrencyService } from '../../services/currencyService';
import { getTerminalsByCompany } from '../../services/posTerminalService';
import { checkActiveShift } from '../../services/posShiftService';
import { AccountService } from '../../services/accountService';
import { QuickSaleCategoryResponseDto } from '../../types/quickSaleCategory';
import { QuickSaleProductResponseDto } from '../../types/quickSaleProduct';
import { QuickSaleSettingResponseDto } from '../../types/quickSaleSetting';
import { QuickSaleItemDto, QuickSaleRequestDto, PaymentType } from '../../types/quickSale';
import { StockCardResponseDto } from '../../types/stock';
import { CurrencyResponseDto } from '../../types/currency';
import { PosTerminalResponseDto } from '../../types/posTerminal';
import { PosShiftResponseDto } from '../../types/posShift';
import { AccountResponseDto } from '../../types/account';
import { useAuth } from '../../context';
import { useSidebar } from '../../context/useSidebar';
import PosShiftModal from '../../modals/quickSale/PosShiftModal';
import SearchableSelect from '../../components/form/SearchableSelect';

interface CartItem {
  stockId: string;
  stockName: string;
  unitId: string;
  unitName: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  total: number;
}

const QuickSalePOSPage: React.FC = () => {
  // Terminal & Vardiya State
  const [terminals, setTerminals] = useState<PosTerminalResponseDto[]>([]);
  const [selectedTerminal, setSelectedTerminal] = useState<PosTerminalResponseDto | null>(null);
  const [activeShift, setActiveShift] = useState<PosShiftResponseDto | null>(null);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isTerminalSelected, setIsTerminalSelected] = useState(false);

  // Satış State
  const [categories, setCategories] = useState<QuickSaleCategoryResponseDto[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [products, setProducts] = useState<QuickSaleProductResponseDto[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState<QuickSaleSettingResponseDto | null>(null);
  const [stocks, setStocks] = useState<StockCardResponseDto[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType.CASH);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isReturnMode, setIsReturnMode] = useState(false);

  const { user } = useAuth();
  const { isExpanded, toggleSidebar } = useSidebar();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  // Terminal listesini yükle
  const fetchTerminals = useCallback(async () => {
    if (!user?.companyId) return;

    try {
      const result = await getTerminalsByCompany(user.companyId);
      if (result.ok) {
        const activeTerminals = (result.data || []).filter(t => t.isActive);
        setTerminals(activeTerminals);
      }
    } catch (error) {
      console.error('Terminal fetch hatası:', error);
    }
  }, [user?.companyId]);

  // Terminal seçildiğinde vardiya kontrolü yap
  const handleTerminalSelect = useCallback(async (terminalId: string) => {
    const terminal = terminals.find(t => t.terminalId === terminalId);
    if (!terminal || !user?.id) return;

    // 🔍 PRE-FLIGHT CHECK: Terminal ayarlarını kontrol et
    console.log('🔍 Terminal Pre-Flight Check:', {
      terminalName: terminal.terminalName,
      warehouseId: terminal.defaultWarehouseId,
      cashId: terminal.defaultCashId,
      bankId: terminal.defaultBankId,
    });

    // ⚠️ CRITICAL: Eksik ayarları kontrol et
    const missingConfigs: string[] = [];
    if (!terminal.defaultWarehouseId) missingConfigs.push('Depo');
    if (!terminal.defaultCashId) missingConfigs.push('Kasa');
    if (!terminal.defaultBankId) missingConfigs.push('Banka/POS');

    if (missingConfigs.length > 0) {
      console.warn('⚠️ Terminal yapılandırması eksik:', missingConfigs);
      
      const confirmMessage = `⚠️ Terminal Yapılandırması Eksik\n\n` +
        `"${terminal.terminalName}" terminali için şu ayarlar yapılmamış:\n` +
        missingConfigs.map(c => `• ${c}`).join('\n') +
        `\n\n📌 Çözüm Seçenekleri:\n` +
        `1. "POS Terminal" sayfasından bu terminali düzenleyin\n` +
        `2. Genel ayarları kontrol edin\n\n` +
        `⚠️ Bu terminal ile satış yapılamayabilir.\n\n` +
        `Yine de devam etmek istiyor musunuz?`;

      if (!confirm(confirmMessage)) {
        return;
      }
      
      showNotification('error', `Terminal ayarları eksik. Lütfen "${terminal.terminalName}" terminalini yapılandırın.`);
    }

    setSelectedTerminal(terminal);
    
    try {
      const result = await checkActiveShift(terminalId, user.id, user.companyId);
      if (result.ok && result.data) {
        // Açık vardiya var
        setActiveShift(result.data);
        setIsTerminalSelected(true);
        showNotification('success', `${terminal.terminalName} - Vardiya devam ediyor`);
      } else {
        // Açık vardiya yok, vardiya başlatma modali aç
        setActiveShift(null);
        setIsShiftModalOpen(true);
      }
    } catch (error) {
      console.error('Vardiya kontrol hatası:', error);
      showNotification('error', 'Vardiya kontrolü yapılamadı');
    }
  }, [terminals, user, showNotification]);

  // Vardiya modal kapandığında
  const handleShiftModalClose = (shiftStarted?: boolean) => {
    console.log('🔄 Vardiya modal kapatıldı, shiftStarted:', shiftStarted);
    console.log('📊 Mevcut activeShift:', activeShift);
    
    setIsShiftModalOpen(false);
    
    if (shiftStarted && selectedTerminal && user?.id) {
      // Vardiya başlatıldı veya kapatıldı
      if (activeShift && activeShift.shiftId) {
        console.log('🔚 Vardiya kapatıldı');
        // Vardiya kapatıldı - Terminal seçim ekranına dön
        setActiveShift(null);
        setSelectedTerminal(null);
        setIsTerminalSelected(false);
        setCart([]); // Sepeti temizle
        showNotification('success', 'Vardiya kapatıldı. İyi günler!');
      } else {
        console.log('🔄 Vardiya başlatıldı, kontrol ediliyor...');
        // Vardiya başlatıldı - Tekrar kontrol et
        checkActiveShift(selectedTerminal.terminalId, user.id, user.companyId)
          .then(result => {
            console.log('✅ Vardiya kontrol sonucu:', result);
            if (result.ok && result.data) {
              console.log('📋 Vardiya bilgileri:', result.data);
              setActiveShift(result.data);
              setIsTerminalSelected(true);
              showNotification('success', 'Vardiya başlatıldı. Satışa başlayabilirsiniz!');
            } else {
              console.error('❌ Vardiya kontrol hatası:', result);
              showNotification('error', 'Vardiya bilgileri alınamadı');
            }
          })
          .catch(error => {
            console.error('💥 Vardiya kontrol exception:', error);
            showNotification('error', 'Vardiya kontrolü sırasında hata oluştu');
          });
      }
    } else if (!shiftStarted) {
      console.log('❌ İptal edildi, terminal seçimi sıfırlanıyor');
      // İptal edildi, terminal seçimini sıfırla
      setSelectedTerminal(null);
      setActiveShift(null);
      setIsTerminalSelected(false);
    }
  };

  // Vardiya aç/kapat toggle
  const handleEndShift = () => {
    // Vardiya kapalıysa aç, açıksa kapat
    setIsShiftModalOpen(true);
  };

  const fetchCategories = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) return;

    try {
      const result = await getQuickSaleCategoriesByBranch(user.companyId, user.branchId);
      if (result.ok) {
        const activeCategories = result.data.filter(c => c.isActive);
        setCategories(activeCategories);
        if (activeCategories.length > 0 && !selectedCategory) {
          setSelectedCategory(activeCategories[0].categoryId);
        }
      }
    } catch (error) {
      console.error('Kategori fetch hatası:', error);
    }
  }, [user?.companyId, user?.branchId, selectedCategory]);

  const fetchProducts = useCallback(async () => {
    if (!selectedCategory || !user?.companyId) return;

    try {
      const result = await getQuickSaleProductsByCategory(selectedCategory, user.companyId);
      if (result.ok) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error('Ürün fetch hatası:', error);
    }
  }, [selectedCategory, user?.companyId]);

  const fetchSettings = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) return;

    try {
      const result = await getQuickSaleSettings(user.companyId, user.branchId);
      if (result.ok && result.data) {
        setSettings(result.data);
      }
    } catch (error) {
      console.error('Ayar fetch hatası:', error);
    }
  }, [user?.companyId, user?.branchId]);

  const fetchStocks = useCallback(async () => {
    if (!user?.companyId || !user?.branchId) return;

    try {
      console.log('📡 Stoklar backend\'den çekiliyor...');
      const result = await getAllStockCards(user.companyId, user.branchId);
      console.log('📡 Backend sonucu:', result);
      
      if (result.ok) {
        console.log('📦 Gelen stok sayısı:', result.data.length);
        
        // İlk stokun barkodlarını incele
        if (result.data.length > 0 && result.data[0].barcodes) {
          console.log('🔍 İLK STOK RAW DATA:');
          console.log('  Stok:', result.data[0].stockName);
          console.log('  Barkodlar:', JSON.stringify(result.data[0].barcodes, null, 2));
        }
        
        setStocks(result.data.filter(s => s.isActive));
      }
    } catch (error) {
      console.error('Stok fetch hatası:', error);
    }
  }, [user?.companyId, user?.branchId]);

  const fetchCurrencies = useCallback(async () => {
    try {
      const data = await CurrencyService.getAllCurrencies();
      setCurrencies(data.filter(c => c.isActive));
    } catch (error) {
      console.error('Para birimi fetch hatası:', error);
    }
  }, []);

  const fetchAccounts = useCallback(async () => {
    if (!user?.companyId) return;

    try {
      console.log('👥 Cariler yükleniyor...');
      const data = await AccountService.getAllAccountsByCompany(user.companyId);
      const activeAccounts = data.filter(a => a.isActive);
      setAccounts(activeAccounts);
      console.log('✅ Cariler yüklendi:', activeAccounts.length);

      // Varsayılan cariyi settings'ten al (ilk yüklemede)
      if (!selectedAccountId && settings?.defaultAccountId) {
        setSelectedAccountId(settings.defaultAccountId);
        console.log('📌 Varsayılan cari ayarlandı:', settings.defaultAccountId);
      }
    } catch (error) {
      console.error('Cari fetch hatası:', error);
    }
  }, [user?.companyId, settings?.defaultAccountId, selectedAccountId]);

  // 🎯 POS MODU: Sidebar'ı otomatik gizle
  useEffect(() => {
    // URL parametresini kontrol et
    const urlParams = new URLSearchParams(window.location.search);
    const isPOSMode = urlParams.get('mode') === 'pos';
    
    console.log('🖥️ POS Kasa Modu:', isPOSMode ? 'Yeni Pencere' : 'Normal');
    console.log('📊 Sidebar durumu:', isExpanded ? 'Açık' : 'Kapalı');
    
    // Sidebar açıksa kapat
    if (isExpanded) {
      console.log('🔄 Sidebar kapatılıyor...');
      toggleSidebar();
    }

    // Cleanup: Sayfa değiştiğinde sidebar'ı geri aç (sadece normal modda)
    return () => {
      if (!isPOSMode) {
        console.log('🖥️ POS Kasa Modu kapandı: Sidebar geri açılıyor...');
        if (!isExpanded) {
          toggleSidebar();
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Sadece mount/unmount'ta çalış

  useEffect(() => {
    fetchTerminals();
    fetchStocks();
    fetchCurrencies();
    fetchAccounts();
  }, [fetchTerminals, fetchStocks, fetchCurrencies, fetchAccounts]);

  // Terminal seçildikten sonra ayarları yükle
  useEffect(() => {
    if (isTerminalSelected) {
      fetchCategories();
      fetchSettings();
    }
  }, [isTerminalSelected, fetchCategories, fetchSettings]);

  // Settings yüklendiğinde varsayılan cariyi set et
  useEffect(() => {
    if (settings?.defaultAccountId && !selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(settings.defaultAccountId);
      console.log('📌 Varsayılan cari ayarlandı (settings):', settings.defaultAccountId);
    }
  }, [settings, selectedAccountId, accounts.length]);

  // Terminal'de varsayılan cari varsa (opsiyonel) onu set et
  useEffect(() => {
    if (selectedTerminal?.defaultAccountId && !selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(selectedTerminal.defaultAccountId);
      console.log('📌 Varsayılan cari ayarlandı (terminal):', selectedTerminal.defaultAccountId);
    }
  }, [selectedTerminal?.defaultAccountId, selectedAccountId, accounts.length]);

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts();
    }
  }, [selectedCategory, fetchProducts]);

  const addToCart = (product: QuickSaleProductResponseDto) => {
    const stock = stocks.find(s => s.stockId === product.stockCardId);
    if (!stock) {
      showNotification('error', 'Ürün bilgisi bulunamadı');
      return;
    }

    const existingItem = cart.find(item => item.stockId === stock.stockId);
    
    if (existingItem) {
      // Miktarı artır
      setCart(cart.map(item =>
        item.stockId === stock.stockId
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
          : item
      ));
    } else {
      // Yeni ürün ekle
      const price = product.price || stock.priceDefinitions?.[0]?.stockPrice || 0;
      const newItem: CartItem = {
        stockId: stock.stockId,
        stockName: product.customLabel || stock.stockName,
        unitId: stock.unitId || '',
        unitName: stock.unitName || '',
        quantity: 1,
        unitPrice: price,
        taxRate: stock.stockTaxRate,
        total: price,
      };
      setCart([...cart, newItem]);
    }
  };

  // Barkod ile ürün ara ve sepete ekle (BACKEND API İLE)
  const handleBarcodeSearch = useCallback(async (barcode?: string) => {
    // Parametre yoksa state'ten al
    const searchInput = (barcode || barcodeInput).trim();
    
    if (!searchInput) {
      console.log('⚠️ Boş barkod, arama yapılmıyor');
      return;
    }

    // Miktar ve barkod ayrıştırma (5*123456 veya 123456*5 formatı)
    let quantity = 1;
    let searchBarcode = searchInput;
    
    // * karakteri var mı kontrol et
    if (searchInput.includes('*')) {
      const parts = searchInput.split('*');
      if (parts.length === 2) {
        // İlk kısım sayı mı?
        if (!isNaN(Number(parts[0])) && parts[0].trim() !== '') {
          quantity = parseInt(parts[0].trim());
          searchBarcode = parts[1].trim();
        }
        // İkinci kısım sayı mı?
        else if (!isNaN(Number(parts[1])) && parts[1].trim() !== '') {
          searchBarcode = parts[0].trim();
          quantity = parseInt(parts[1].trim());
        }
      }
    }

    // Miktar geçerli mi kontrol et
    if (quantity < 1 || quantity > 9999) {
      showNotification('error', 'Miktar 1-9999 arasında olmalıdır');
      return;
    }

    console.log('🔍 Barkod aranıyor:', searchBarcode, 'Miktar:', quantity);
    setIsLoading(true);

    try {
      // 🚀 Backend'den direkt barkod ile stok kartını getir (TEK API CALL!)
      console.log('🌐 Backend API\'ye barkod sorgusu gönderiliyor...');
      console.log('🔍 Aranan Barkod:', searchBarcode);
      console.log('📊 Miktar:', quantity);
      console.log('🏢 Company ID:', user?.companyId);
      
      if (!user?.companyId) {
        showNotification('error', 'Şirket bilgisi bulunamadı');
        return;
      }

      const stockResult = await getStockCardByBarcode(searchBarcode, user.companyId);
      
      if (!stockResult.ok || !stockResult.data) {
        console.log('❌ Barkod bulunamadı:', searchBarcode);
        console.log('❌ Backend yanıtı:', stockResult);
        
        // Hata mesajını parse et
        let errorMessage = `❌ Barkod bulunamadı: ${searchBarcode}`;
        
        if (!stockResult.ok) {
          // Backend'den gelen hata mesajını kullan
          const errorResult = stockResult as { ok: false; message?: string };
          if (errorResult.message) {
            errorMessage = errorResult.message;
          }
        }
        
        showNotification('error', errorMessage);
        setBarcodeInput(''); // Input'u temizle ki tekrar denesin
        return;
      }

      const stock = stockResult.data;
      console.log('✅ Stok kartı bulundu:', stock.stockName);

      // Fiyat kontrolü
      const price = stock.priceDefinitions?.[0]?.stockPrice || 0;
      if (price === 0) {
        console.warn('⚠️ Ürün fiyatı 0 TL:', stock.stockName);
        if (!window.confirm(`${stock.stockName} ürününün fiyatı 0 TL. Yine de eklemek istiyor musunuz?`)) {
          setBarcodeInput('');
          return;
        }
      }

      // 3. Sepete ekle veya miktarı artır
      const existingItem = cart.find(item => item.stockId === stock.stockId);
      
      if (existingItem) {
        console.log('📦 Sepette var, miktar artırılıyor...');
        setCart(cart.map(item =>
          item.stockId === stock.stockId
            ? { ...item, quantity: item.quantity + quantity, total: (item.quantity + quantity) * item.unitPrice }
            : item
        ));
      } else {
        console.log('📦 Sepete yeni ürün ekleniyor...');
        const newItem: CartItem = {
          stockId: stock.stockId,
          stockName: stock.stockName,
          unitId: stock.unitId || '',
          unitName: stock.unitName || '',
          quantity: quantity,
          unitPrice: price,
          taxRate: stock.stockTaxRate,
          total: price * quantity,
        };
        setCart([...cart, newItem]);
      }
      
      showNotification('success', `✅ ${stock.stockName} (${quantity} adet)`);
      setBarcodeInput('');
      
    } catch (error: unknown) {
      console.error('❌ Barkod arama hatası:', error);
      
      // Detaylı hata mesajı
      let errorMessage = '❌ Barkod aranırken hata oluştu';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } }; message?: string };
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else if (axiosError.message) {
          errorMessage = axiosError.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      showNotification('error', errorMessage);
      setBarcodeInput(''); // Input'u temizle
    } finally {
      setIsLoading(false);
    }
  }, [cart, barcodeInput, user?.companyId, showNotification]);

  // Numerik keypad buton tıklama
  const handleNumpadClick = useCallback((value: string) => {
    console.log('🎹 Keypad tıklandı:', value);
    
    if (value === 'clear') {
      console.log('🗑️ Temizleniyor...');
      setBarcodeInput('');
    } else if (value === 'backspace') {
      setBarcodeInput(prev => {
        const newValue = prev.slice(0, -1);
        console.log('⌫ Backspace:', prev, '→', newValue);
        return newValue;
      });
    } else if (value === 'enter') {
      console.log('✅ Enter basıldı, aranacak:', barcodeInput);
      handleBarcodeSearch(barcodeInput);
    } else {
      setBarcodeInput(prev => {
        const newValue = prev + value;
        console.log('➕ Eklendi:', prev, '+', value, '=', newValue);
        return newValue;
      });
    }
  }, [barcodeInput, handleBarcodeSearch]);

  const updateQuantity = (stockId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.stockId === stockId) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity, total: newQuantity * item.unitPrice };
      }
      return item;
    }));
  };

  const removeFromCart = (stockId: string) => {
    setCart(cart.filter(item => item.stockId !== stockId));
  };

  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const tax = cart.reduce((sum, item) => sum + (item.total * item.taxRate / 100), 0);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  // 🚀 FULLSCREEN API
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      // Tam ekrana geç
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
        console.log('🖥️ Tam ekran modu aktif');
      }).catch(err => {
        console.error('Tam ekran hatası:', err);
        alert('Tam ekran modu desteklenmiyor veya izin reddedildi.');
      });
    } else {
      // Tam ekrandan çık
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
        console.log('🖥️ Tam ekran modu kapandı');
      });
    }
  }, []);

  // Fullscreen değişikliklerini dinle
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // F11 keyboard shortcut (opsiyonel - browser default F11'i override etmez)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F11 zaten browser'da fullscreen yapar, biz Ctrl+F için listener ekleyelim
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleFullscreen]);

  const handleCheckout = async () => {
    console.log('🛒 CHECKOUT BAŞLADI');
    console.log('📦 Sepet:', cart);
    console.log('🖥️ Terminal:', selectedTerminal);
    console.log('⏰ Vardiya:', activeShift);
    console.log('👤 User:', user);
    console.log('⚙️ Settings:', settings);
    
    if (cart.length === 0) {
      console.warn('❌ Sepet boş');
      showNotification('error', 'Sepet boş');
      return;
    }

    if (!selectedTerminal) {
      console.warn('❌ Terminal seçilmedi');
      showNotification('error', 'Terminal seçilmedi');
      return;
    }

    if (!activeShift || !activeShift.shiftId) {
      console.warn('❌ Vardiya açık değil');
      showNotification('error', 'Vardiya açık değil! Lütfen önce vardiyayı başlatın.');
      return;
    }

    // 🔒 Güvenlik: Vardiya bu kullanıcıya ait mi kontrol et
    if (activeShift.userId && activeShift.userId !== user?.id) {
      console.warn('❌ Vardiya başka kullanıcıya ait');
      showNotification('error', `Bu vardiya başka bir kullanıcıya ait! (${activeShift.userName || 'Bilinmiyor'})`);
      return;
    }

    // 🎯 SMART FALLBACK CHAIN: Terminal → Genel Ayarlar → Error
    console.log('🔄 Configuration Resolution başlıyor...');
    
    // 1. Warehouse Resolution
    let warehouseId = selectedTerminal.defaultWarehouseId;
    let warehouseSource = 'Terminal';
    if (!warehouseId && settings?.defaultWarehouseId) {
      warehouseId = settings.defaultWarehouseId;
      warehouseSource = 'Genel Ayarlar';
    }
    console.log(`🏭 Warehouse: ${warehouseId} (Kaynak: ${warehouseSource})`);

    // 2. Cash Resolution
    let cashId = selectedTerminal.defaultCashId;
    let cashSource = 'Terminal';
    if (!cashId && settings?.defaultCashId) {
      cashId = settings.defaultCashId;
      cashSource = 'Genel Ayarlar';
    }
    console.log(`💰 Cash: ${cashId} (Kaynak: ${cashSource})`);

    // 3. Bank Resolution (Kart ödemesi için gerekli olabilir)
    let bankId = selectedTerminal.defaultBankId;
    let bankSource = 'Terminal';
    if (!bankId && settings?.defaultBankAccountId) {
      bankId = settings.defaultBankAccountId;
      bankSource = 'Genel Ayarlar';
    }
    console.log(`🏦 Bank/POS: ${bankId} (Kaynak: ${bankSource})`);

    // 4. Account Resolution (Önce manuel seçim, sonra terminal default, sonra settings)
    let accountId = selectedAccountId;
    let accountSource = 'Manuel Seçim';
    if (!accountId && selectedTerminal.defaultAccountId) {
      accountId = selectedTerminal.defaultAccountId;
      accountSource = 'Terminal';
    }
    if (!accountId && settings?.defaultAccountId) {
      accountId = settings.defaultAccountId;
      accountSource = 'Genel Ayarlar';
    }
    console.log(`📋 Account: ${accountId} (Kaynak: ${accountSource})`);

    // 🚨 VALIDATION: Tüm gerekli alanları kontrol et
    const missingFields: Array<{field: string, terminalMissing: boolean, settingsMissing: boolean, manualSelection?: boolean}> = [];
    
    if (!warehouseId) {
      missingFields.push({
        field: 'Depo',
        terminalMissing: !selectedTerminal.defaultWarehouseId,
        settingsMissing: !settings?.defaultWarehouseId
      });
    }
    
    if (!cashId) {
      missingFields.push({
        field: 'Kasa',
        terminalMissing: !selectedTerminal.defaultCashId,
        settingsMissing: !settings?.defaultCashId
      });
    }

    // Kart ödemesinde Banka/POS zorunlu
    if (paymentType === PaymentType.CREDIT_CARD && !bankId) {
      missingFields.push({
        field: 'Banka/POS',
        terminalMissing: !selectedTerminal.defaultBankId,
        settingsMissing: !settings?.defaultBankAccountId
      });
    }
    
    if (!accountId) {
      missingFields.push({
        field: 'Müşteri (Cari)',
        terminalMissing: !selectedTerminal.defaultAccountId, // Opsiyonel ama varsa fallback
        settingsMissing: !settings?.defaultAccountId,
        manualSelection: !selectedAccountId
      });
    }

    if (missingFields.length > 0) {
      console.error('❌ CRITICAL: Gerekli yapılandırmalar eksik:', missingFields);
      
      // 📋 Enterprise-Grade Error Message
      let errorMessage = '═══════════════════════════════════\n';
      errorMessage += '⚠️  YAPILANDIRMA HATASI\n';
      errorMessage += '═══════════════════════════════════\n\n';
      errorMessage += `Terminal: ${selectedTerminal.terminalName}\n`;
      errorMessage += `Şube: ${selectedTerminal.branchName || 'Bilinmiyor'}\n\n`;
      errorMessage += '❌ Eksik Yapılandırmalar:\n\n';
      
      missingFields.forEach(({field, terminalMissing, settingsMissing, manualSelection}) => {
        errorMessage += `• ${field}\n`;
        if (field === 'Müşteri (Cari)') {
          errorMessage += `  Manuel Seçim: ${manualSelection ? '❌ Yapılmadı' : '✓ Yapıldı'}\n`;
          errorMessage += `  Genel Ayarlar: ${settingsMissing ? '❌ Tanımlı değil' : '✓ Tanımlı'}\n\n`;
        } else {
          errorMessage += `  Terminal: ${terminalMissing ? '❌ Tanımlı değil' : '✓ Tanımlı'}\n`;
          errorMessage += `  Genel Ayarlar: ${settingsMissing ? '❌ Tanımlı değil' : '✓ Tanımlı'}\n\n`;
        }
      });
      
      errorMessage += '───────────────────────────────────\n';
      errorMessage += '📌 Çözüm Adımları:\n\n';
      
      const hasTerminalIssues = missingFields.some(f => f.terminalMissing);
      const hasSettingsIssues = missingFields.some(f => f.settingsMissing);
      
      // Müşteri seçim sorunu ayrı göster
      const hasAccountIssue = missingFields.some(f => f.field === 'Müşteri (Cari)');
      const hasOtherIssues = missingFields.some(f => f.field !== 'Müşteri (Cari)');
      
      if (hasAccountIssue && !hasOtherIssues) {
        // Sadece müşteri seçimi eksik
        errorMessage += '• Lütfen yukarıdaki "Müşteri (Cari)" alanından bir müşteri seçin\n';
        errorMessage += '• VEYA Menü → Hızlı Satış Ayarları → Varsayılan Müşteri tanımlayın\n\n';
      } else if (hasTerminalIssues && hasSettingsIssues) {
        errorMessage += '1️⃣ ÖNCELİKLİ: POS Terminal Ayarları\n';
        errorMessage += `   • Menü → POS Terminal\n`;
        errorMessage += `   • "${selectedTerminal.terminalName}" terminalini düzenle\n`;
        errorMessage += `   • Eksik alanları doldur\n\n`;
        errorMessage += '2️⃣ ALTERNATİF: Genel Ayarlar (Fallback)\n';
        errorMessage += `   • Menü → Hızlı Satış Ayarları\n`;
        errorMessage += `   • Şubenizi seçin\n`;
        errorMessage += `   • Varsayılan değerleri tanımlayın\n\n`;
        if (hasAccountIssue) {
          errorMessage += '3️⃣ Müşteri Seçimi\n';
          errorMessage += `   • Ödeme ekranında "Müşteri (Cari)" alanından seçim yapın\n\n`;
        }
      } else if (hasTerminalIssues) {
        errorMessage += '• Menü → POS Terminal\n';
        errorMessage += `• "${selectedTerminal.terminalName}" düzenle\n`;
        errorMessage += '• Eksik alanları doldur\n\n';
      } else {
        errorMessage += '• Menü → Hızlı Satış Ayarları\n';
        errorMessage += '• Şubenizi seçin\n';
        errorMessage += '• Eksik alanları doldur\n\n';
      }
      
      errorMessage += '───────────────────────────────────\n';
      errorMessage += 'ℹ️  Sistem önce Terminal ayarlarını,\n';
      errorMessage += '   sonra Genel Ayarları kontrol eder.\n';
      errorMessage += '═══════════════════════════════════';
      
      alert(errorMessage);
      showNotification('error', `Yapılandırma eksik! ${missingFields.length} alan tanımlanmalı.`);
      return;
    }

    console.log('✅ Tüm yapılandırmalar başarıyla çözüldü');
    console.log('📊 Configuration Summary:', {
      warehouse: { id: warehouseId, source: warehouseSource },
      cash: { id: cashId, source: cashSource },
      bank: { id: bankId, source: bankSource },
      account: { id: accountId, source: accountSource }
    });

    const defaultCurrency = currencies.find(c => c.currencyCode === 'TRY');
    console.log('💱 Para Birimi:', defaultCurrency);
    
    if (!defaultCurrency) {
      console.error('❌ TRY para birimi bulunamadı');
      showNotification('error', 'TRY para birimi bulunamadı');
      return;
    }

    console.log('✅ Tüm validasyonlar geçti, API isteği gönderiliyor...');
    setIsLoading(true);
    
    try {
      const items: QuickSaleItemDto[] = cart.map(item => ({
        stockId: item.stockId,
        unitId: item.unitId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
      }));

      const request: QuickSaleRequestDto = {
        companyId: user?.companyId || '',
        branchId: user?.branchId || '',
        userId: user?.id || '',
        terminalId: selectedTerminal.terminalId,
        businessCenterId: selectedTerminal.businessCenterId, // 🏢 İş Merkezi (Terminal'den alınır)
        warehouseId: warehouseId || '',
        accountId: accountId || '',
        currencyId: defaultCurrency.currencyId || '',
        paymentType: paymentType,
        paymentTargetId: paymentType === PaymentType.CASH ? (cashId || '') : (bankId || ''),
        items: items,
        description: `Hızlı Satış - ${selectedTerminal.terminalName}`,
      };

      console.log('📤 REQUEST PAYLOAD:', JSON.stringify(request, null, 2));
      console.log('🌐 API Endpoint: POST /api/v1/trade/quick-sales' + (isReturnMode ? '/return' : ''));
      console.log('📋 Headers:', {
        'X-Company-ID': user?.companyId,
        'X-User-ID': user?.id,
      });
      console.log('🔄 İşlem Tipi:', isReturnMode ? 'İADE' : 'SATIŞ');

      const result = isReturnMode 
        ? await processQuickReturn(request, user?.companyId, user?.id)
        : await processQuickSale(request, user?.companyId, user?.id);

      console.log('📥 BACKEND RESPONSE:', result);

      if (result.ok && result.data) {
        console.log('📦 Response Data:', result.data);
        
        if (result.data.success) {
          console.log(isReturnMode ? '✅ İade başarılı!' : '✅ Satış başarılı!');
          showNotification('success', isReturnMode 
            ? `✅ İade tamamlandı! Fiş No: ${result.data.invoiceNo}`
            : `✅ Satış tamamlandı! Fiş No: ${result.data.invoiceNo}`
          );
          setCart([]);
          
          // Otomatik yazdırma
          if (settings?.autoPrint) {
            console.log('📄 Otomatik yazdırma:', result.data.invoiceNo);
            // TODO: Burada yazdırma fonksiyonu çağrılabilir
          }

          // İşlem bilgilerini logla
          console.log(isReturnMode ? '💰 İade Detayı:' : '💰 Satış Detayı:', {
            fisNo: result.data.invoiceNo,
            tutar: total.toFixed(2),
            terminal: selectedTerminal.terminalName,
            vardiya: activeShift?.shiftId,
            kullanici: user?.username || 'Bilinmiyor',
            islem: isReturnMode ? 'İADE' : 'SATIŞ',
          });
        } else {
          console.error('❌ Backend success=false döndü:', result.data.message);
          showNotification('error', result.data.message || (isReturnMode ? 'İade işlemi başarısız' : 'Satış işlemi başarısız'));
        }
      } else {
        console.error('❌ Backend hatası:', result);
        const errorResult = result as { ok: false; message?: string };
        const errorMsg = errorResult.message || 'Satış işlemi başarısız';
        showNotification('error', errorMsg);
      }
    } catch (error: unknown) {
      console.error('💥 SATIŞ HATASI:', error);
      
      let errorMessage = 'Satış işlemi sırasında hata oluştu';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } }; message?: string };
        console.error('Hata detayı:', {
          message: axiosError.message,
          response: axiosError.response,
        });
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else if (axiosError.message) {
          errorMessage = axiosError.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      showNotification('error', errorMessage);
    } finally {
      console.log('🏁 CHECKOUT BİTTİ');
      setIsLoading(false);
    }
  };

  const { subtotal, tax, total } = calculateTotals();

  const filteredProducts = products.filter(p =>
    p.stockName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.customLabel?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Terminal Seçim Ekranı
  if (!isTerminalSelected || !selectedTerminal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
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

          <div className="bg-white rounded-lg border shadow-lg p-6">
            <div className="text-center mb-6">
              <div className="inline-flex p-4 bg-indigo-100 rounded-full mb-4">
                <Monitor className="w-12 h-12 text-indigo-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Hızlı Satış Sistemi</h1>
              <p className="text-gray-600">Çalışacağınız kasayı (terminali) seçerek başlayın</p>
              {user && (
                <p className="text-sm text-gray-500 mt-2">
                  👤 {user.username}
                </p>
              )}
            </div>

            {terminals.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-3" />
                <p className="text-gray-900 font-medium mb-2">Aktif Terminal Bulunamadı</p>
                <p className="text-sm text-gray-500 mb-4">
                  Şubenizde kayıtlı aktif terminal bulunmuyor.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                  <p className="text-xs text-blue-800">
                    <strong>💡 Bilgi:</strong> Terminal, fiziksel satış kasalarınızı temsil eder. 
                    Terminal tanımlamak için lütfen yöneticinizle iletişime geçin.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 mb-4">
                  <p className="text-xs text-indigo-800">
                    <strong>📌 Kasa Seçimi:</strong> Terminal seçtikten sonra vardiya başlatmanız istenecektir. 
                    Vardiya açılmadan satış yapılamaz.
                  </p>
                </div>
                {terminals.map((terminal) => {
                  // 🎯 Configuration Health Check
                  const configStatus = {
                    warehouse: !!terminal.defaultWarehouseId,
                    cash: !!terminal.defaultCashId,
                    bank: !!terminal.defaultBankId,
                  };
                  
                  const configuredCount = Object.values(configStatus).filter(Boolean).length;
                  const isFullyConfigured = configuredCount === 3;
                  const isPartiallyConfigured = configuredCount > 0 && configuredCount < 3;
                  const isNotConfigured = configuredCount === 0;
                  
                  // Status colors
                  let statusColor = 'green';
                  let statusText = 'Hazır';
                  let borderColor = 'border-gray-200 hover:border-indigo-500 hover:bg-indigo-50';
                  
                  if (isNotConfigured) {
                    statusColor = 'red';
                    statusText = 'Yapılandırılmamış';
                    borderColor = 'border-red-300 bg-red-50';
                  } else if (isPartiallyConfigured) {
                    statusColor = 'amber';
                    statusText = 'Eksik Ayarlar';
                    borderColor = 'border-amber-300 bg-amber-50';
                  }
                  
                  return (
                    <button
                      key={terminal.terminalId}
                      onClick={() => handleTerminalSelect(terminal.terminalId)}
                      className={`w-full flex items-center justify-between p-4 border-2 rounded-lg transition-all group ${borderColor}`}
                    >
                      <div className="flex items-center space-x-3 flex-1">
                        <div className={`p-2 rounded-lg ${
                          isFullyConfigured 
                            ? 'bg-gray-100 group-hover:bg-indigo-100' 
                            : `bg-${statusColor}-200`
                        }`}>
                          <Monitor className={`w-5 h-5 ${
                            isFullyConfigured 
                              ? 'text-gray-600 group-hover:text-indigo-600' 
                              : `text-${statusColor}-700`
                          }`} />
                        </div>
                        <div className="text-left flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900">{terminal.terminalName}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              isFullyConfigured 
                                ? 'bg-green-100 text-green-700' 
                                : isPartiallyConfigured 
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {isFullyConfigured ? '✓' : `${configuredCount}/3`} {statusText}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{terminal.branchName}</p>
                          
                          {/* Configuration Details */}
                          <div className="flex items-center gap-3 mt-2 text-xs">
                            <span className={configStatus.warehouse ? 'text-green-600' : 'text-red-600'}>
                              {configStatus.warehouse ? '✓' : '✗'} Depo
                            </span>
                            <span className={configStatus.cash ? 'text-green-600' : 'text-red-600'}>
                              {configStatus.cash ? '✓' : '✗'} Kasa
                            </span>
                            <span className={configStatus.bank ? 'text-green-600' : 'text-red-600'}>
                              {configStatus.bank ? '✓' : '✗'} POS
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 h-screen">
        {/* Sol Panel - Ürün Seçimi */}
        <div className="lg:col-span-2 bg-white border-r flex flex-col">
          {/* Header */}
          <div className="border-b bg-white p-4">
            {/* Top Bar - Minimalist */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`p-1.5 rounded-lg ${isReturnMode ? 'bg-orange-600' : 'bg-slate-600'}`}>
                  {isReturnMode ? (
                    <RotateCcw className="w-4 h-4 text-white" />
                  ) : (
                    <ShoppingCart className="w-4 h-4 text-white" />
                  )}
                </div>
                <div>
                  <h1 className={`text-base font-semibold ${isReturnMode ? 'text-orange-600' : 'text-gray-900'}`}>
                    {isReturnMode ? 'Hızlı İade' : 'Hızlı Satış'}
                  </h1>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span className="font-medium">{selectedTerminal?.terminalName}</span>
                    
                    {/* Configuration Status */}
                    {selectedTerminal && (() => {
                      const hasWarehouse = !!selectedTerminal.defaultWarehouseId || !!settings?.defaultWarehouseId;
                      const hasCash = !!selectedTerminal.defaultCashId || !!settings?.defaultCashId;
                      const hasBank = !!selectedTerminal.defaultBankId || !!settings?.defaultBankAccountId;
                      const hasAccount = !!selectedAccountId || !!selectedTerminal.defaultAccountId || !!settings?.defaultAccountId;

                      const missingConfigBadges: string[] = [];
                      if (!hasWarehouse) missingConfigBadges.push('Depo');
                      if (!hasCash) missingConfigBadges.push('Kasa');
                      // Kart ödemesinde bankayı da eksik say
                      if (paymentType === PaymentType.CREDIT_CARD && !hasBank) missingConfigBadges.push('Banka/POS');

                      if (missingConfigBadges.length > 0) {
                        return (
                          <>
                            <span>•</span>
                            <span className="text-amber-600 font-medium" title="Yapılandırma eksik">
                              ⚙️ Ayar Eksik ({missingConfigBadges.join(', ')})
                            </span>
                          </>
                        );
                      }

                      if (!hasAccount) {
                        return (
                          <>
                            <span>•</span>
                            <span className="text-amber-600 font-medium" title="Müşteri (cari) seçilmedi">
                              👤 Müşteri seçin
                            </span>
                          </>
                        );
                      }
                      return null;
                    })()}
                    
                    {/* Shift Status */}
                    {activeShift && activeShift.shiftId ? (
                      <>
                        <span>•</span>
                        <div className="flex items-center text-green-600">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                          Açık
                        </div>
                        <span>•</span>
                        <span className="text-gray-600">
                          Açılış: {activeShift.openingCash?.toFixed(2) || '0.00'} TL
                        </span>
                        <span>•</span>
                        <span className="text-blue-600">
                          {user?.username}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>•</span>
                        <div className="flex items-center text-red-600 font-medium">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1"></div>
                          Vardiya Kapalı
                        </div>
                        <span>•</span>
                        <span className="text-amber-600 font-medium">
                          ⚠️ Lütfen vardiya başlatın
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {/* İade Modu Toggle */}
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 rounded-lg border">
                  <span className={`text-xs font-medium ${!isReturnMode ? 'text-slate-700' : 'text-gray-400'}`}>
                    Satış
                  </span>
                  <button
                    onClick={() => {
                      setIsReturnMode(!isReturnMode);
                      showNotification('success', !isReturnMode ? '🔄 İade moduna geçildi' : '✓ Satış moduna geçildi');
                    }}
                    disabled={cart.length > 0}
                    className={`relative w-10 h-5 rounded-full transition-colors ${
                      isReturnMode ? 'bg-orange-600' : 'bg-slate-600'
                    } ${cart.length > 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    title={cart.length > 0 ? 'Sepeti boşaltıp mod değiştirebilirsiniz' : 'İade/Satış modu değiştir'}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                      isReturnMode ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                  <span className={`text-xs font-medium ${isReturnMode ? 'text-orange-600' : 'text-gray-400'}`}>
                    İade
                  </span>
                </div>
                {/* Tam Ekran Butonu */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  title={isFullscreen ? 'Tam ekrandan çık (Esc)' : 'Tam ekran (F11 veya Ctrl+F)'}
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" />
                  ) : (
                    <Maximize className="w-4 h-4" />
                  )}
                </button>
                {/* Vardiya Butonu */}
                <button
                  onClick={handleEndShift}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    activeShift && activeShift.shiftId
                      ? 'text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100'
                      : 'text-green-700 bg-green-50 border border-green-200 hover:bg-green-100'
                  }`}
                >
                  {activeShift && activeShift.shiftId ? 'Vardiya Kapat' : 'Vardiya Başlat'}
                </button>
              </div>
            </div>

            {/* İade Modu Bilgilendirme */}
            {isReturnMode && (
              <div className="mb-3 bg-orange-50 border border-orange-200 rounded-lg p-2 flex items-start space-x-2">
                <RotateCcw className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-orange-800">
                  <p className="font-semibold">İade Modu Aktif</p>
                  <p className="text-orange-700">Müşteri iade ürünlerini okutun. Para müşteriye iade edilecek.</p>
                </div>
              </div>
            )}

            {/* Barkod Input */}
            <div className="mb-3 relative">
              <Tag className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Barkod..."
                value={barcodeInput}
                onChange={(e) => {
                  const newValue = e.target.value;
                  console.log('⌨️ Input değişti:', newValue);
                  setBarcodeInput(newValue);
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    console.log('⏎ Enter basıldı, aranacak:', barcodeInput);
                    handleBarcodeSearch();
                  }
                }}
                className={`w-full border rounded-lg pl-8 pr-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 ${
                  isReturnMode 
                    ? 'border-orange-300 focus:ring-orange-400 focus:border-orange-400' 
                    : 'border-slate-300 focus:ring-slate-400 focus:border-slate-400'
                }`}
                autoComplete="off"
              />
            </div>

            {/* Numerik Keypad - Calculator Style */}
            <div className="mb-3">
              <div className="grid grid-cols-5 gap-2">
                {/* Sol Taraf: Rakamlar (3x4 Calculator Layout) */}
                {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleNumpadClick(num)}
                    className={`h-11 bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-slate-400 rounded-lg shadow-sm hover:shadow-md active:scale-95 text-lg font-bold text-slate-700 hover:text-slate-900 transition-all duration-150 ${
                      num === '0' ? 'col-span-2' : ''
                    }`}
                  >
                    {num}
                  </button>
                ))}
                
                {/* Sağ Taraf: İşlem Butonları */}
                <button
                  onClick={() => handleNumpadClick('*')}
                  className="row-start-1 col-start-4 h-11 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-sm hover:shadow-md active:scale-95 text-xl font-bold transition-all duration-150"
                  title="Çarpı (Miktar)"
                >
                  ×
                </button>
                <button
                  onClick={() => handleNumpadClick('backspace')}
                  className="row-start-1 col-start-5 h-11 bg-amber-500 hover:bg-amber-600 text-white rounded-lg shadow-sm hover:shadow-md active:scale-95 text-xl font-bold transition-all duration-150"
                  title="Sil"
                >
                  ←
                </button>
                <button
                  onClick={() => handleNumpadClick('clear')}
                  className="row-start-2 col-start-4 h-11 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm hover:shadow-md active:scale-95 text-base font-bold transition-all duration-150"
                  title="Temizle"
                >
                  C
                </button>
                <button
                  onClick={() => {
                    console.log('🔘 Ara butonuna tıklandı, mevcut değer:', barcodeInput);
                    handleBarcodeSearch();
                  }}
                  disabled={!barcodeInput.trim() || isLoading}
                  className="row-start-2 col-start-5 h-11 bg-slate-600 hover:bg-slate-700 disabled:bg-slate-300 text-white rounded-lg shadow-sm hover:shadow-md active:scale-95 text-sm font-bold transition-all duration-150 disabled:cursor-not-allowed"
                  title="Ara"
                >
                  {isLoading ? '...' : 'ARA'}
                </button>
              </div>
            </div>

            {/* Ürün Arama - Minimalist */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Ürün ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
              />
            </div>
          </div>

          {/* Kategori Sekmeleri */}
          <div className="border-b bg-gray-50 p-2 overflow-x-auto">
            <div className="flex space-x-2">
              {categories.map((category) => (
                <button
                  key={category.categoryId}
                  onClick={() => setSelectedCategory(category.categoryId)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === category.categoryId
                      ? 'text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                  style={{
                    backgroundColor: selectedCategory === category.categoryId ? category.buttonColor : undefined,
                  }}
                >
                  {category.categoryName}
                </button>
              ))}
            </div>
          </div>

          {/* Ürün Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredProducts.map((product) => {
                const category = categories.find(c => c.categoryId === product.categoryId);
                const buttonColor = product.buttonColor || category?.buttonColor || '#3B82F6';
                
                return (
                  <button
                    key={product.mappingId}
                    onClick={() => addToCart(product)}
                    className="aspect-square rounded-lg border-2 hover:shadow-md transition-all p-3 flex flex-col items-center justify-center text-center"
                    style={{ 
                      borderColor: buttonColor,
                      backgroundColor: `${buttonColor}08`
                    }}
                  >
                    <Package className="w-8 h-8 mb-2" style={{ color: buttonColor }} />
                    <p className="text-xs font-medium text-gray-900 line-clamp-2 mb-1">
                      {product.customLabel || product.stockName}
                    </p>
                    {product.price && (
                      <p className="text-xs font-semibold" style={{ color: buttonColor }}>
                        {product.price.toFixed(2)} TL
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Ürün bulunamadı</p>
              </div>
            )}
          </div>
        </div>

        {/* Sağ Panel - Sepet ve Ödeme */}
        <div className="bg-gray-50 flex flex-col">
          {/* Sepet Header */}
          <div className={`text-white p-4 ${isReturnMode ? 'bg-orange-600' : 'bg-slate-600'}`}>
            <div className="flex items-center space-x-2 mb-2">
              {isReturnMode ? (
                <RotateCcw className="w-5 h-5" />
              ) : (
                <ShoppingCart className="w-5 h-5" />
              )}
              <h2 className="text-lg font-semibold">{isReturnMode ? 'İade Sepeti' : 'Sepet'}</h2>
            </div>
            <p className="text-sm opacity-90">{cart.length} ürün</p>
          </div>

          {/* Sepet İçeriği */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {cart.map((item) => (
              <div key={item.stockId} className={`bg-white rounded-lg border p-3 ${
                isReturnMode ? 'border-orange-200 bg-orange-50' : ''
              }`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    {isReturnMode && (
                      <span className="inline-block px-1.5 py-0.5 bg-orange-600 text-white text-xs rounded font-medium mb-1">
                        İADE
                      </span>
                    )}
                    <h3 className="text-sm font-medium text-gray-900 mb-1">
                      {item.stockName}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {item.unitPrice.toFixed(2)} TL × {item.quantity} {item.unitName}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.stockId)}
                    className="text-red-600 hover:text-red-800 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.stockId, -1)}
                      className={`w-7 h-7 rounded border flex items-center justify-center ${
                        isReturnMode 
                          ? 'border-orange-300 hover:bg-orange-100' 
                          : 'border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.stockId, 1)}
                      className={`w-7 h-7 rounded border flex items-center justify-center ${
                        isReturnMode 
                          ? 'border-orange-300 hover:bg-orange-100' 
                          : 'border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <p className={`text-sm font-semibold ${isReturnMode ? 'text-orange-600' : 'text-gray-900'}`}>
                    {item.total.toFixed(2)} TL
                  </p>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="text-center py-12">
                {isReturnMode ? (
                  <RotateCcw className="w-16 h-16 text-orange-300 mx-auto mb-3" />
                ) : (
                  <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                )}
                <p className={`text-sm ${isReturnMode ? 'text-orange-500' : 'text-gray-500'}`}>
                  {isReturnMode ? 'İade sepeti boş' : 'Sepet boş'}
                </p>
                {isReturnMode && (
                  <p className="text-xs text-orange-400 mt-1">İade edilecek ürünleri okutun</p>
                )}
              </div>
            )}
          </div>

          {/* Toplam ve Ödeme */}
          <div className="border-t bg-white p-4 space-y-3">
            {/* Özet */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Ara Toplam</span>
                <span>{subtotal.toFixed(2)} TL</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>KDV</span>
                <span>{tax.toFixed(2)} TL</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                <span>Toplam</span>
                <span>{total.toFixed(2)} TL</span>
              </div>
            </div>

            {/* Ödeme Yöntemi */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">Ödeme Yöntemi</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaymentType(PaymentType.CASH)}
                  className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border-2 transition-colors ${
                    paymentType === PaymentType.CASH
                      ? 'border-slate-600 bg-slate-50 text-slate-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                  <span className="text-sm font-medium">Nakit</span>
                </button>
                <button
                  onClick={() => setPaymentType(PaymentType.CREDIT_CARD)}
                  className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border-2 transition-colors ${
                    paymentType === PaymentType.CREDIT_CARD
                      ? 'border-slate-600 bg-slate-50 text-slate-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span className="text-sm font-medium">Kart</span>
                </button>
              </div>
            </div>

            {/* Müşteri Seçimi */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Müşteri (Cari) <span className="text-red-500">*</span>
              </label>
              <SearchableSelect
                options={accounts.map(a => ({
                  value: a.accountId,
                  label: `${a.accountCode} - ${a.accountName} ${a.accountSurname || ''}`.trim()
                }))}
                value={selectedAccountId}
                onChange={(val) => {
                  setSelectedAccountId(val || '');
                  console.log('👤 Cari değiştirildi:', val);
                }}
                placeholder={accounts.length > 0 ? "Müşteri seçiniz veya arayın..." : "Cariler yükleniyor..."}
                helperText={
                  selectedAccountId && accounts.length > 0
                    ? `✓ Seçili: ${accounts.find(a => a.accountId === selectedAccountId)?.accountName || 'Yükleniyor...'}`
                    : settings?.defaultAccountId
                    ? "💡 Varsayılan müşteri ayarlanmış. Değiştirmek için yukarıdan seçim yapabilirsiniz."
                    : "⚠️ Lütfen bir müşteri seçin"
                }
                disabled={accounts.length === 0}
              />
              {accounts.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">
                  ⚠️ Cari bulunamadı. Lütfen önce cari kartı tanımlayın.
                </p>
              )}
            </div>

            {/* Ödeme/İade Butonu */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || isLoading}
              className={`w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-white border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                isReturnMode 
                  ? 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500' 
                  : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  İşleniyor...
                </>
              ) : (
                <>
                  {isReturnMode ? (
                    <RotateCcw className="w-4 h-4 mr-2" />
                  ) : (
                    <Calculator className="w-4 h-4 mr-2" />
                  )}
                  {isReturnMode 
                    ? `İadeyi Tamamla (${total.toFixed(2)} TL)` 
                    : `Ödemeyi Tamamla (${total.toFixed(2)} TL)`
                  }
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Vardiya Modal */}
      {isShiftModalOpen && selectedTerminal && (
        <PosShiftModal
          terminalId={selectedTerminal.terminalId}
          terminalName={selectedTerminal.terminalName}
          activeShift={activeShift}
          onClose={handleShiftModalClose}
        />
      )}
    </div>
  );
};

export default QuickSalePOSPage;

