import React, { useState, useEffect } from 'react';
import { 
  Save, 
  ArrowLeft, 
  Package, 
  Tag, 
  Settings, 
  AlertCircle,
  CheckCircle,
  X,
  Info,
  Plus,
  Trash
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import { StockCardRequestDto } from '../../types/stock';

interface StockRequest {
  stockId?: string;
  stockCode: string;
  stockName: string;
  stockTaxRate: number | null;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId: string;
  stockTypeId: string;
  unitId: string;
  mainGroupId?: string;
  subMainGroupId?: string;
  categoryId?: string;
  priceTypeId?: string;
  barcodeTypeId?: string;
  shelfNo?: string;
  rackNo?: string;
  createdUserId: string;
}

interface ValidationError {
  field: string;
  message: string;
}

interface FieldInfo {
  label: string;
  placeholder: string;
  maxLength: number;
  required: boolean;
  type: 'text' | 'number' | 'select' | 'checkbox';
  options?: { value: string; label: string }[];
  description?: string;
}

interface PriceItem {
  id?: string;
  name: string;
  amount: number | '';
  currency: string;
}

interface TokenUserExtras {
  id?: number;
  branchCode?: string;
  companyCode?: string;
}

/**
 * Yeni stok kartı oluşturma sayfasını render eder.
 * Kullanıcıların temel stok bilgilerini, kategori bilgilerini, sistem bilgilerini,
 * fiyatları ve barkodları girmesine olanak tanır.
 */
const StockCreatePage: React.FC = () => {
  const { user } = useAuth();

  const [formData, setFormData] = useState<StockRequest>({
    subMenuId: '',
    createdUserId: '',
    stockName: '',
    stockCode: '',
    stockTypeId: 'MATERIAL',
    unitId: 'ADET',
    stockTaxRate: 18,
    mainGroupId: '',
    subMainGroupId: '',
    categoryId: '',
    isActive: true,
    branchId: '',
    companyId: '',
    priceTypeId: '',
    barcodeTypeId: '',
    shelfNo: '',
    rackNo: '',
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showValidationSummary, setShowValidationSummary] = useState(false);

  // dynamic options
  const [menuOptions, setMenuOptions] = useState<{ value: string; label: string }[]>([]);
  const [mainGroupOptions, setMainGroupOptions] = useState<{ value: string; label: string }[]>([]);
  const [subGroupOptions, setSubGroupOptions] = useState<{ value: string; label: string }[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<{ value: string; label: string }[]>([]);
  const [priceTypeOptions, setPriceTypeOptions] = useState<{ value: string; label: string }[]>([]);
  const [barcodeTypeOptions, setBarcodeTypeOptions] = useState<{ value: string; label: string }[]>([]);

  // extra collections
  const [prices, setPrices] = useState<PriceItem[]>([
    { name: 'Standart', amount: 0, currency: 'TRY' }
  ]);
  const [barcodes, setBarcodes] = useState<string[]>(['']);

  // Prefill createdUserId, branchCode, companyCode from token/user
  useEffect(() => {
    const local = localStorage.getItem('user');
    const localUser: TokenUserExtras | null = local ? JSON.parse(local) : null;

    if (user || localUser) {
      setFormData(prev => ({
        ...prev,
        createdUserId: String((user?.id ?? localUser?.id) ?? ''),
        branchId: localUser?.branchCode ?? prev.branchId,
        companyId: localUser?.companyCode ?? prev.companyId,
      }));
    }
  }, [user]);

  // Fetch menus and main groups
  useEffect(() => {
    (async () => {
      try {
        const menusRes = await apiRequest<{ id: string; name: string }[]>('/menus');
        if ('ok' in menusRes && menusRes.ok) {
          setMenuOptions(menusRes.data.map(m => ({ value: m.id, label: m.name })));
          if (menusRes.data.length > 0) {
            setFormData(prev => ({ ...prev, subMenuId: prev.subMenuId || menusRes.data[0].id }));
          }
        }
      } catch (e) {
        console.warn('Menü listesi alınamadı', e);
      }
      try {
        const mainGroupsRes = await apiRequest<{ id: string; name: string }[]>('/groups/main');
        if ('ok' in mainGroupsRes && mainGroupsRes.ok) {
          setMainGroupOptions(mainGroupsRes.data.map(g => ({ value: g.id, label: g.name })));
          if (mainGroupsRes.data.length > 0 && !formData.mainGroupId) {
            setFormData(prev => ({ ...prev, mainGroupId: mainGroupsRes.data[0].id }));
          }
        }
      } catch (e) {
        console.warn('Ana grup listesi alınamadı', e);
      }
    })();
  }, [formData.mainGroupId, formData.subMenuId]);

  // Fetch sub groups when mainGroupId changes
  useEffect(() => {
    (async () => {
      if (!formData.mainGroupId) {
        setSubGroupOptions([]);
        setFormData(prev => ({ ...prev, subMainGroupId: '', categoryId: '' }));
        return;
      }
      try {
        const res = await apiRequest<{ id: string; name: string }[]>(`/groups/sub?mainGroupId=${formData.mainGroupId}`);
        if ('ok' in res && res.ok) {
          setSubGroupOptions(res.data.map(s => ({ value: s.id, label: s.name })));
          if (res.data.length > 0 && !formData.subMainGroupId) {
            setFormData(prev => ({ ...prev, subMainGroupId: res.data[0].id }));
          }
        }
      } catch (e) {
        console.warn('Alt grup listesi alınamadı', e);
      }
    })();
  }, [formData.mainGroupId, formData.subMainGroupId]);

  // Fetch categories when subMainGroupId changes
  useEffect(() => {
    (async () => {
      if (!formData.subMainGroupId) {
        setCategoryOptions([]);
        setFormData(prev => ({ ...prev, categoryId: '', subMenuId: '' }));
        return;
      }
      try {
        const res = await apiRequest<{ id: string; name: string }[]>(`/groups/category?subGroupId=${formData.subMainGroupId}`);
        if ('ok' in res && res.ok) {
          setCategoryOptions(res.data.map(c => ({ value: c.id, label: c.name })));
          if (res.data.length > 0 && !formData.categoryId) {
            setFormData(prev => ({ ...prev, categoryId: res.data[0].id }));
          }
        }
      } catch (e) {
        console.warn('Kategori listesi alınamadı', e);
      }
    })();
  }, [formData.subMainGroupId, formData.categoryId]);

  // Fetch price types
  useEffect(() => {
    (async () => {
      try {
        const res = await apiRequest<{ priceTypeId: string; priceTypeName: string }[]>('/price-types');
        if ('ok' in res && res.ok) {
          setPriceTypeOptions(res.data.map(pt => ({ value: pt.priceTypeId, label: pt.priceTypeName })));
          if (res.data.length > 0 && !formData.priceTypeId) {
            setFormData(prev => ({ ...prev, priceTypeId: res.data[0].priceTypeId }));
          }
        }
      } catch (e) {
        console.warn('Fiyat tipi listesi alınamadı', e);
      }
    })();
  }, [formData.priceTypeId]);

  // Fetch barcode types
  useEffect(() => {
    (async () => {
      try {
        const res = await apiRequest<{ barcodeTypeId: string; barcodeTypeName: string }[]>('/barcode-types');
        if ('ok' in res && res.ok) {
          setBarcodeTypeOptions(res.data.map(bt => ({ value: bt.barcodeTypeId, label: bt.barcodeTypeName })));
          if (res.data.length > 0 && !formData.barcodeTypeId) {
            setFormData(prev => ({ ...prev, barcodeTypeId: res.data[0].barcodeTypeId }));
          }
        }
      } catch (e) {
        console.warn('Barkod tipi listesi alınamadı', e);
      }
    })();
  }, [formData.barcodeTypeId]);

  // Fetch stock types
  const [stockTypeOptions, setStockTypeOptions] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const res = await apiRequest<{ stockTypeId: string; stockTypeName: string }[]>('/v1/stock-types');
        if ('ok' in res && res.ok) {
          setStockTypeOptions(res.data.map(st => ({ value: st.stockTypeId, label: st.stockTypeName })));
          if (res.data.length > 0 && !formData.stockTypeId) {
            setFormData(prev => ({ ...prev, stockTypeId: res.data[0].stockTypeId }));
          }
        }
      } catch (e) {
        console.warn('Stok tipi listesi alınamadı', e);
      }
    })();
  }, [formData.stockTypeId]);

  // Fetch units
  const [unitOptions, setUnitOptions] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const res = await apiRequest<{ unitId: string; unitName: string }[]>('/v1/units');
        if ('ok' in res && res.ok) {
          setUnitOptions(res.data.map(u => ({ value: u.unitId, label: u.unitName })));
          if (res.data.length > 0 && !formData.unitId) {
            setFormData(prev => ({ ...prev, unitId: res.data[0].unitId }));
          }
        }
      } catch (e) {
        console.warn('Birim listesi alınamadı', e);
      }
    })();
  }, [formData.unitId]);

  // Field configurations
  const fieldConfigs: Record<keyof StockRequest, FieldInfo> = {
    subMenuId: {
      label: 'Menü ID',
      placeholder: 'Menü identifier\'ını seçin',
      maxLength: 36,
      required: true,
      type: 'select',
      options: menuOptions,
      description: 'Sistem menü referansı için kullanılır'
    },
    createdUserId: {
      label: 'Oluşturan Kullanıcı ID',
      placeholder: 'Kullanıcı identifier\'ını girin',
      maxLength: 36,
      required: true,
      type: 'text',
      description: 'Kaydı oluşturan kullanıcının referansı'
    },
    stockName: {
      label: 'Stok Adı',
      placeholder: 'Ürün veya malzeme adını girin',
      maxLength: 255,
      required: true,
      type: 'text',
      description: 'Stoğun açıklayıcı adı'
    },
    stockCode: {
      label: 'Stok Kodu',
      placeholder: 'STK001, PRD002 gibi',
      maxLength: 50,
      required: true,
      type: 'text',
      description: 'Benzersiz stok tanımlama kodu'
    },
    stockTypeId: {
      label: 'Stok Tipi',
      placeholder: 'Stok tipini seçin',
      maxLength: 20,
      required: true,
      type: 'select',
      options: stockTypeOptions,
      description: 'Stoğun kategorik sınıflandırması'
    },
    unitId: {
      label: 'Birim',
      placeholder: 'Ölçü birimini seçin',
      maxLength: 10,
      required: true,
      type: 'select',
      options: unitOptions,
      description: 'Stoğun ölçüm birimi'
    },
    stockTaxRate: {
      label: 'KDV Oranı (%)',
      placeholder: '18.00',
      maxLength: 0,
      required: true,
      type: 'number',
      description: 'Vergi oranı yüzde olarak'
    },
    mainGroupId: {
      label: 'Ana Grup ID',
      placeholder: 'Ana grup seçin',
      maxLength: 36,
      required: true,
      type: 'select',
      options: mainGroupOptions,
      description: 'Birincil kategori referansı'
    },
    subMainGroupId: {
      label: 'Alt Grup ID',
      placeholder: 'Alt grup seçin',
      maxLength: 36,
      required: true,
      type: 'select',
      options: subGroupOptions,
      description: 'İkincil kategori referansı'
    },
    categoryId: {
      label: 'Kategori ID',
      placeholder: 'Kategori seçin',
      maxLength: 36,
      required: true,
      type: 'select',
      options: categoryOptions,
      description: 'Detay kategori referansı'
    },
    isActive: {
      label: 'Aktif Durumu',
      placeholder: '',
      maxLength: 0,
      required: true,
      type: 'checkbox',
      description: 'Stoğun kullanım durumu'
    },
    branchId: {
      label: 'Şube Kodu',
      placeholder: '001, 002 gibi',
      maxLength: 10,
      required: true,
      type: 'text',
      description: 'İşletme şube referansı'
    },
    companyId: {
      label: 'Şirket Kodu',
      placeholder: '001, 002 gibi',
      maxLength: 10,
      required: true,
      type: 'text',
      description: 'Ana şirket referansı'
    },
    priceTypeId: {
      label: 'Fiyat Tipi',
      placeholder: 'Fiyat tipi seçin',
      maxLength: 36,
      required: true,
      type: 'select',
      options: priceTypeOptions,
      description: 'Stoğun fiyat tipini belirtir'
    },
    barcodeTypeId: {
      label: 'Barkod Tipi',
      placeholder: 'Barkod tipi seçin',
      maxLength: 36,
      required: true,
      type: 'select',
      options: barcodeTypeOptions,
      description: 'Stoğun barkod tipini belirtir'
    },
    shelfNo: {
      label: 'Raf Numarası',
      placeholder: 'A1, B2 gibi',
      maxLength: 20,
      required: false,
      type: 'text',
      description: 'Stoğun depolandığı raf numarası'
    },
    rackNo: {
      label: 'Depo Bölmesi Numarası',
      placeholder: 'D-01, S-02 gibi',
      maxLength: 20,
      required: false,
      type: 'text',
      description: 'Stoğun depolandığı depo bölmesi numarası'
    },
    stockId: {
      label: 'Stok ID',
      placeholder: 'Stok ID (otomatik oluşturulur)',
      maxLength: 36,
      required: false,
      type: 'text',
      description: 'Stok kartının benzersiz kimliği'
    }
  };

  const validateField = (field: keyof StockRequest, value: string | number | boolean | null | undefined): string | null => {
    const config = fieldConfigs[field];
    
    if (config.required) {
      if (field === 'stockTaxRate' && (value === null || value === undefined)) {
        return `${config.label} zorunludur`;
      }
      if (field === 'isActive' && typeof value !== 'boolean') {
        return `${config.label} zorunludur`;
      }
      if (typeof value === 'string' && value.trim() === '') {
        return `${config.label} zorunludur`;
      }
    }

    if (typeof value === 'string' && config.maxLength > 0 && value.length > config.maxLength) {
      return `${config.label} maksimum ${config.maxLength} karakter olabilir`;
    }

    // Özel validasyonlar
    if (field === 'stockTaxRate' && value !== null && value !== undefined && typeof value === 'number') {
      if (value < 0 || value > 100) {
        return 'KDV oranı 0-100 arasında olmalıdır';
      }
    }

    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationError[] = [];
    
    (Object.keys(formData) as Array<keyof StockRequest>).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors.push({ field, message: error });
      }
    });

    setErrors(newErrors);
    setShowValidationSummary(newErrors.length > 0);
    return newErrors.length === 0;
  };

  const handleInputChange = (field: keyof StockRequest, value: string | number | boolean | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear specific field error
    setErrors(prev => prev.filter(error => error.field !== field));
    
    // Hide validation summary if errors are being corrected
    if (errors.length <= 1) {
      setShowValidationSummary(false);
    }
  };

  // Prices handlers
  const addPrice = () => setPrices(prev => [...prev, { name: '', amount: 0, currency: 'TRY' }]);
  const removePrice = (index: number) => setPrices(prev => prev.filter((_, i) => i !== index));
  const updatePrice = (index: number, key: keyof PriceItem, value: string | number) => {
    setPrices(prev => prev.map((p, i) => i === index ? { ...p, [key]: value } : p));
  };

  // Barcodes handlers
  const addBarcode = () => setBarcodes(prev => [...prev, '']);
  const removeBarcode = (index: number) => setBarcodes(prev => prev.filter((_, i) => i !== index));
  const updateBarcode = (index: number, value: string) => setBarcodes(prev => prev.map((b, i) => i === index ? value : b));

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const stockCardPayload: StockCardRequestDto = {
        stockId: formData.stockId,
        stockCode: formData.stockCode,
        stockName: formData.stockName,
        stockTaxRate: formData.stockTaxRate ?? 0,
        isActive: formData.isActive,
        companyId: formData.companyId,
        branchId: formData.branchId,
        subMenuId: formData.subMenuId,
        stockTypeId: formData.stockTypeId,
        unitId: formData.unitId,
        mainGroupId: formData.mainGroupId,
        subMainGroupId: formData.subMainGroupId,
        categoryId: formData.categoryId,
        priceTypeId: formData.priceTypeId,
        barcodeTypeId: formData.barcodeTypeId,
        shelfNo: formData.shelfNo,
        rackNo: formData.rackNo,
        barcodes: barcodes.filter(b => b.trim() !== '').map(b => ({
          barcodeValue: b,
          barcodeStockCode: formData.stockCode,
          barcodeMaster: false, // Defaulting to false, logic for master barcode needed if applicable
          barcodeOrder: 0, // Defaulting to 0, needs proper ordering logic
          isActive: true,
          companyId: formData.companyId,
          branchId: formData.branchId,
          subMenuId: formData.subMenuId,
          barcodeTypeId: formData.barcodeTypeId as string, // Assuming barcodeType is mandatory if barcodes are present
          unitId: formData.unitId,
          stockCardId: formData.stockId || '', // StockId will be set by backend on creation
        })),
        priceDefinitions: prices.filter(p => p.name.trim() !== '' && p.amount !== '').map(p => ({
          priceListId: '', // This will be set on the backend for the newly created price list
          stockCardId: '', // This will be set on the backend
          unitId: formData.unitId,
          priceOrder: 0, // Needs proper ordering logic
          stockPrice: Number(p.amount),
          isActive: true,
          currency: p.currency,
          priceType: formData.priceTypeId as string, // Using the priceTypeId from formData
          companyId: formData.companyId,
          branchId: formData.branchId,
          subMenuId: formData.subMenuId,
        })),
      };

      // Backend endpoint örnek: /inventory/stocks
      const res = await apiRequest('/api/stock-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stockCardPayload),
      });

      if ('ok' in res && res.ok) {
        setIsSaved(true);
        setTimeout(() => {
          setIsSaved(false);
          // Form reset
          const local = localStorage.getItem('user');
          const localUser: TokenUserExtras | null = local ? JSON.parse(local) : null;
          setFormData({
            subMenuId: '',
            createdUserId: String((user?.id ?? localUser?.id) ?? ''),
            stockName: '',
            stockCode: '',
            stockTypeId: 'MATERIAL',
            unitId: 'ADET',
            stockTaxRate: 18,
            mainGroupId: '',
            subMainGroupId: '',
            categoryId: '',
            isActive: true,
            branchId: localUser?.branchCode ?? '',
            companyId: localUser?.companyCode ?? '',
            priceTypeId: '',
            barcodeTypeId: '',
            shelfNo: '',
            rackNo: '',
          });
          setPrices([{ name: 'Standart', amount: 0, currency: 'TRY' }]);
          setBarcodes(['']);
        }, 1500);
      } else {
        const message = !('ok' in res) || res.ok ? 'Kayıt başarısız' : (res.message ?? 'Kayıt başarısız');
        throw new Error(message);
      }
    } catch (error) {
      console.error('Hata:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    console.log('Geri dönülüyor...');
  };

  const getFieldError = (field: string): string | null => {
    const error = errors.find(e => e.field === field);
    return error ? error.message : null;
  };

  const getRemainingChars = (field: keyof StockRequest, value: string): number => {
    const config = fieldConfigs[field];
    return config.maxLength > 0 ? config.maxLength - value.length : 0;
  };

  const renderField = (field: keyof StockRequest) => {
    const config = fieldConfigs[field];
    const error = getFieldError(field);
    const value = formData[field];

    const baseClasses = `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
      error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'
    }`;

    // dynamic options selection
    const dynamicOptions = (
      field === 'subMenuId' ? menuOptions :
      field === 'mainGroupId' ? mainGroupOptions :
      field === 'subMainGroupId' ? subGroupOptions :
      field === 'categoryId' ? categoryOptions :
      field === 'stockTypeId' ? stockTypeOptions :
      field === 'unitId' ? unitOptions :
      field === 'priceTypeId' ? priceTypeOptions :
      field === 'barcodeTypeId' ? barcodeTypeOptions :
      undefined
    );

    switch (config.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <input
              type="text"
              value={value as string}
              onChange={(e) => handleInputChange(field, e.target.value)}
              placeholder={config.placeholder}
              maxLength={config.maxLength}
              className={baseClasses}
            />
            {config.maxLength > 0 && (
              <div className="flex justify-between text-xs text-gray-500">
                <span>{config.description}</span>
                <span className={getRemainingChars(field, value as string) < 10 ? 'text-orange-500' : ''}>
                  {(value as string).length}/{config.maxLength}
                </span>
              </div>
            )}
          </div>
        );

      case 'number':
        return (
          <div className="space-y-2">
            <input
              type="number"
              value={(value as number) || ''}
              onChange={(e) => handleInputChange(field, parseFloat(e.target.value) || null)}
              placeholder={config.placeholder}
              min="0"
              max="100"
              step="0.01"
              className={baseClasses}
            />
            <div className="text-xs text-gray-500">{config.description}</div>
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <select
              value={value as string}
              onChange={(e) => handleInputChange(field, e.target.value)}
              className={baseClasses}
            >
              {(dynamicOptions || config.options || []).map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className="text-xs text-gray-500">{config.description}</div>
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={value as boolean}
                onChange={(e) => handleInputChange(field, e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Stok kartı aktif durumda</span>
            </div>
            <div className="text-xs text-gray-500">{config.description}</div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Success Message */}
        {isSaved && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2 z-50">
            <CheckCircle className="w-5 h-5" />
            <span>Stok kartı başarıyla oluşturuldu!</span>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleBack}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Package className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Yeni Stok Kartı Oluştur</h1>
                    <p className="text-gray-600">Sistem için yeni bir stok kartı tanımlayın</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="text-sm text-gray-500">
                  Zorunlu alanlar <span className="text-red-500">*</span> ile işaretlidir
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Validation Summary */}
        {showValidationSummary && errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800 mb-2">
                  Lütfen aşağıdaki hataları düzeltin:
                </h3>
                <ul className="text-sm text-red-700 space-y-1">
                  {errors.map((error, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                      <span>{error.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => setShowValidationSummary(false)}
                className="text-red-500 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Temel Bilgiler */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-2">
                  <Package className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Temel Stok Bilgileri</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.stockName.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('stockName')}
                  {getFieldError('stockName') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('stockName')}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.stockCode.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('stockCode')}
                  {getFieldError('stockCode') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('stockCode')}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.stockTypeId.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('stockTypeId')}
                  {getFieldError('stockTypeId') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('stockTypeId')}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.unitId.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('unitId')}
                  {getFieldError('unitId') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('unitId')}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.stockTaxRate.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('stockTaxRate')}
                  {getFieldError('stockTaxRate') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('stockTaxRate')}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.isActive.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('isActive')}
                  {getFieldError('isActive') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('isActive')}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Kategori Bilgileri */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-2">
                  <Tag className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Kategori Bilgileri</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                {(['mainGroupId', 'subMainGroupId', 'categoryId'] as const).map(field => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {fieldConfigs[field].label} <span className="text-red-500">*</span>
                    </label>
                    {renderField(field)}
                    {getFieldError(field) && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle className="w-4 h-4" />
                        <span>{getFieldError(field)}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Sistem Bilgileri */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-2">
                  <Settings className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Sistem Bilgileri</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {(['subMenuId'] as const).map(field => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {fieldConfigs[field].label} <span className="text-red-500">*</span>
                    </label>
                    {renderField(field)}
                    {getFieldError(field) && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle className="w-4 h-4" />
                        <span>{getFieldError(field)}</span>
                      </p>
                    )}
                  </div>
                ))}

                {(['createdUserId', 'branchId', 'companyId'] as const).map(field => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {fieldConfigs[field].label} <span className="text-red-500">*</span>
                    </label>
                    {renderField(field)}
                    {getFieldError(field) && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle className="w-4 h-4" />
                        <span>{getFieldError(field)}</span>
                      </p>
                    )}
                  </div>
                ))}

                {/* New fields for shelfNo and rackNo */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:col-span-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {fieldConfigs.shelfNo.label}
                    </label>
                    {renderField('shelfNo')}
                    {getFieldError('shelfNo') && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle className="w-4 h-4" />
                        <span>{getFieldError('shelfNo')}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {fieldConfigs.rackNo.label}
                    </label>
                    {renderField('rackNo')}
                    {getFieldError('rackNo') && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle className="w-4 h-4" />
                        <span>{getFieldError('rackNo')}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Fiyatlar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Tag className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Fiyatlar</h2>
                </div>
                <button onClick={addPrice} className="inline-flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-1" /> Yeni Fiyat
                </button>
              </div>
              <div className="p-6 space-y-4">
                {/* Price Type Select */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.priceTypeId.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('priceTypeId')}
                  {getFieldError('priceTypeId') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('priceTypeId')}</span>
                    </p>
                  )}
                </div>
                {prices.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">İsim</label>
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) => updatePrice(idx, 'name', e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="Örn: Standart"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tutar</label>
                      <input
                        type="number"
                        value={p.amount}
                        onChange={(e) => updatePrice(idx, 'amount', parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Para Birimi</label>
                      <select
                        value={p.currency}
                        onChange={(e) => updatePrice(idx, 'currency', e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg"
                      >
                        {['TRY','USD','EUR','GBP'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex justify-end">
                      <button onClick={() => removePrice(idx)} className="inline-flex items-center px-3 py-2 text-sm border rounded hover:bg-gray-50">
                        <Trash className="w-4 h-4 mr-1" /> Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Barkodlar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Tag className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Barkodlar</h2>
                </div>
                <button onClick={addBarcode} className="inline-flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-1" /> Barkod Ekle
                </button>
              </div>
              <div className="p-6 space-y-4">
                {/* Barcode Type Select */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {fieldConfigs.barcodeTypeId.label} <span className="text-red-500">*</span>
                  </label>
                  {renderField('barcodeTypeId')}
                  {getFieldError('barcodeTypeId') && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{getFieldError('barcodeTypeId')}</span>
                    </p>
                  )}
                </div>
                {barcodes.map((b, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                    <div className="md:col-span-5">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Barkod</label>
                      <input
                        type="text"
                        value={b}
                        onChange={(e) => updateBarcode(idx, e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="Örn: 8690000000000"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button onClick={() => removeBarcode(idx)} className="inline-flex items-center px-3 py-2 text-sm border rounded hover:bg-gray-50">
                        <Trash className="w-4 h-4 mr-1" /> Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Form Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">İşlemler</h3>
              <div className="space-y-3">
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Stok Kartını Kaydet
                    </>
                  )}
                </button>
                <button
                  onClick={handleBack}
                  className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Listeye Dön
                </button>
              </div>
            </div>

            {/* Form Info */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
              <div className="flex items-start space-x-2">
                <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-800">
                  <h4 className="font-medium mb-2">Bilgilendirme</h4>
                  <ul className="space-y-1 text-blue-700">
                    <li>• Tüm zorunlu alanları doldurun</li>
                    <li>• Stok kodu benzersiz olmalıdır</li>
                    <li>• KDV oranı 0-100 arasında olmalıdır</li>
                    <li>• Karakter sınırlarına dikkat edin</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Form Statistics */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Form Durumu</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Toplam Alan:</span>
                  <span className="font-medium">14</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Dolu Alanlar:</span>
                  <span className="font-medium text-green-600">
                    {Object.values(formData).filter(value => 
                      value !== '' && value !== null && value !== undefined
                    ).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Hatalar:</span>
                  <span className={`${errors.length > 0 ? 'text-red-600' : 'text-green-600'} font-medium`}>
                    {errors.length}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${(Object.values(formData).filter(value => 
                        value !== '' && value !== null && value !== undefined
                      ).length / 14) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockCreatePage;