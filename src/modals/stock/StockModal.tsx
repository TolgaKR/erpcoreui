import React, { useState, useEffect } from 'react';
import { 
  Save, X, AlertCircle, Package, Barcode, DollarSign, Plus, Trash2
} from 'lucide-react';
import { StockCardRequestDto, BarcodeCardRequestDto } from '../../types/stock';
import { StockPriceDefRequestDto } from '../../types/stockPriceDef';
import { UnitResponseDto } from '../../types/unit';
import { StockTypeResponseDto } from '../../types/stockType';
import { TaxResponseDto } from '../../types/tax';
import { BarcodeTypeResponseDto } from '../../types/barcodetype';
import { StockCategoryResponseDto } from '../../types/stockCategory';
import { StockMainGroupResponseDto } from '../../types/stockMainGroup';
import { StockSubMainGroupResponseDto } from '../../types/stockSubMainGroup';
import { StockPriceListResponseDto } from '../../types/stockPriceList';
import SearchableSelect from '../../components/form/SearchableSelect';

export interface FormErrors {
  [key: string]: string;
}

interface StockModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: StockCardRequestDto) => void;
  initialData?: StockCardRequestDto | null;
  loading?: boolean;
  errors?: FormErrors;
  // Reference data
  units: UnitResponseDto[];
  stockTypes: StockTypeResponseDto[];
  taxes: TaxResponseDto[];
  barcodeTypes: BarcodeTypeResponseDto[];
  categories: StockCategoryResponseDto[];
  mainGroups: StockMainGroupResponseDto[];
  subMainGroups: StockSubMainGroupResponseDto[];
  priceLists: StockPriceListResponseDto[];
  // Callbacks
  onMainGroupChange?: (mainGroupId: string) => void;
  // Required IDs
  companyId: string;
  branchId: string;
  subMenuId?: string;
}

const StockModal: React.FC<StockModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {},
  units,
  stockTypes,
  taxes,
  barcodeTypes,
  categories,
  mainGroups,
  subMainGroups,
  priceLists,
  onMainGroupChange,
  companyId,
  branchId,
  subMenuId
}) => {
  const [formData, setFormData] = useState<StockCardRequestDto>({
    stockCode: '',
    stockName: '',
    stockTaxRate: 18,
    isActive: true,
    companyId,
    branchId,
    subMenuId,
    stockTypeId: '',
    unitId: '',
    mainGroupId: undefined,
    subMainGroupId: undefined,
    categoryId: undefined,
    barcodes: [],
    priceDefinitions: []
  });

  // Initialize form data when modal opens
  useEffect(() => {
    if (open) {
      if (initialData) {
        console.log('🔄 Modal açıldı - initialData:', initialData);
        console.log('📦 Barkodlar yükleniyor:', initialData.barcodes);
        console.log('💰 Fiyatlar yükleniyor:', initialData.priceDefinitions);
        
        setFormData({
          ...initialData,
          companyId,
          branchId,
          subMenuId: subMenuId || initialData.subMenuId,
          // Ensure barcodes and prices are arrays
          barcodes: initialData.barcodes || [],
          priceDefinitions: initialData.priceDefinitions || []
        });
      } else {
        setFormData({
          stockCode: '',
          stockName: '',
          stockTaxRate: taxes.length > 0 ? taxes[0].taxRate : 18,
          isActive: true,
          companyId,
          branchId,
          subMenuId,
          stockTypeId: stockTypes.length > 0 ? stockTypes[0].stockTypeId : '',
          unitId: units.length > 0 ? units[0].unitId : '',
          mainGroupId: mainGroups.length > 0 ? mainGroups[0].mainGroupId : undefined,
          subMainGroupId: undefined,
          categoryId: undefined,
          barcodes: [],
          priceDefinitions: []
        });
      }
    }
  }, [open, initialData, companyId, branchId, subMenuId, taxes, stockTypes, units, mainGroups]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  // ESC key handler
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const handleChange = (field: keyof StockCardRequestDto, value: string | number | boolean | undefined) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Trigger main group change callback
    if (field === 'mainGroupId' && onMainGroupChange) {
      onMainGroupChange(value as string);
      setFormData(prev => ({ ...prev, subMainGroupId: undefined }));
    }
  };

  const addBarcode = () => {
    if (barcodeTypes.length === 0) {
      alert('Önce barkod tipi tanımlamalısınız.');
      return;
    }
    const defaultBarcodeTypeId = barcodeTypes[0].barcodeTypeId;
    setFormData(prev => ({
      ...prev,
      barcodes: [...(prev.barcodes || []), { 
        barcodeCode: '', // Otomatik üretilecek
        barcodeValue: '', // Kullanıcı girecek
        barcodeTypeId: defaultBarcodeTypeId, 
        barcodeMaster: (prev.barcodes || []).length === 0,
        isActive: true,
        companyId,
        branchId,
        unitId: prev.unitId || (units.length > 0 ? units[0].unitId : ''),
        stockCardId: ''
      }]
    }));
  };

  const updateBarcode = (index: number, field: keyof BarcodeCardRequestDto, value: string | boolean) => {
    setFormData(prev => {
      const updatedBarcodes = [...(prev.barcodes || [])];
      
      if (field === 'barcodeMaster') {
        if (value === true) {
          // tek bir master olsun
          updatedBarcodes.forEach((b, i) => {
            updatedBarcodes[i] = { ...b, barcodeMaster: i === index };
          });
        } else {
          // son master'ı kapatmaya izin verme (en az 1 ana barkod şart)
          const next = updatedBarcodes.map((b, i) =>
            i === index ? { ...b, barcodeMaster: false } : b
          );
          const hasAnyMaster = next.some(b => b.barcodeMaster);
          updatedBarcodes.splice(0, updatedBarcodes.length, ...(hasAnyMaster ? next : updatedBarcodes));
        }
      } else {
        updatedBarcodes[index] = { ...updatedBarcodes[index], [field]: value };
      }
      
      return { ...prev, barcodes: updatedBarcodes };
    });
  };

  const removeBarcode = (index: number) => {
    setFormData(prev => {
      const remaining = (prev.barcodes || []).filter((_, i) => i !== index);
      // master silindiyse en az 1 master kalsın
      if (remaining.length > 0 && !remaining.some(b => b.barcodeMaster)) {
        remaining[0] = { ...remaining[0], barcodeMaster: true };
      }
      return { ...prev, barcodes: remaining };
    });
  };

  const addPrice = () => {
    if (!formData.unitId) {
      alert('Önce stok için birim seçiniz.');
      return;
    }
    setFormData(prev => ({
      ...prev,
      priceDefinitions: [...(prev.priceDefinitions || []), { 
        stockPrice: 0,
        currency: 'TRY', 
        priceType: 'SALE', 
        priceListId: priceLists.length > 0 ? priceLists[0].stockPriceListId : undefined,
        priceOrder: (prev.priceDefinitions || []).length + 1,
        isActive: true,
        companyId,
        branchId,
        subMenuId,
        unitId: prev.unitId,
        stockCardId: ''
      }]
    }));
  };

  const updatePrice = (index: number, field: keyof StockPriceDefRequestDto, value: number | string) => {
    setFormData(prev => ({
      ...prev,
      priceDefinitions: (prev.priceDefinitions || []).map((p, i) => 
        i === index ? { ...p, [field]: value } : p
      )
    }));
  };

  const removePrice = (index: number) => {
    setFormData(prev => ({
      ...prev,
      priceDefinitions: (prev.priceDefinitions || []).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity duration-300 z-[100000]"
        onClick={onClose}
        aria-label="Kapat"
      />
      
      {/* Slide Modal */}
      <div className="fixed right-0 top-0 h-full w-full max-w-3xl bg-white dark:bg-gray-900 shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <Package className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {initialData ? 'Stok Kartı Düzenle' : 'Yeni Stok Kartı'}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {initialData ? 'Stok kartı bilgilerini güncelleyin' : 'Stok Kartı Ekle'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Kapat (ESC)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Basic Information */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center">
                <Package className="w-4 h-4 mr-2" />
                Temel Bilgiler
              </h4>
              {/* IMPORTANT: Stock Code comes FIRST (left), Stock Name comes SECOND (right) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Stock Code - NOW FIRST POSITION (LEFT SIDE) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stok Kodu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.stockCode}
                    onChange={(e) => handleChange('stockCode', e.target.value)}
                    placeholder="STK001"
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:text-white ${
                      errors.stockCode ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors.stockCode && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.stockCode}
                    </div>
                  )}
                </div>

                {/* Stock Name - NOW SECOND POSITION (RIGHT SIDE) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stok Adı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.stockName}
                    onChange={(e) => handleChange('stockName', e.target.value)}
                    placeholder="Ürün adını girin"
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:text-white ${
                      errors.stockName ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors.stockName && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.stockName}
                    </div>
                  )}
                </div>

                {/* Tax Rate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    KDV Oranı <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.stockTaxRate}
                    onChange={(e) => handleChange('stockTaxRate', Number(e.target.value))}
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:text-white ${
                      errors.stockTaxRate ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <option value="">Vergi Oranı Seçiniz</option>
                    {taxes.map(tax => (
                      <option key={tax.taxId} value={tax.taxRate}>
                        {tax.taxName} (%{tax.taxRate})
                      </option>
                    ))}
                  </select>
                  {errors.stockTaxRate && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.stockTaxRate}
                    </div>
                  )}
                </div>

                {/* Stock Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stok Tipi <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={stockTypes.map(type => ({ value: type.stockTypeId, label: type.stockTypeName }))}
                    value={formData.stockTypeId}
                    onChange={val => handleChange('stockTypeId', val)}
                    placeholder="Stok Tipi Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                  />
                  {errors.stockTypeId && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.stockTypeId}
                    </div>
                  )}
                </div>

                {/* Unit */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Birim <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={units.map(unit => ({ value: unit.unitId, label: unit.unitName }))}
                    value={formData.unitId}
                    onChange={val => handleChange('unitId', val)}
                    placeholder="Birim Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                  />
                  {errors.unitId && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.unitId}
                    </div>
                  )}
                </div>

                {/* Main Group */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ana Grup <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={mainGroups.map(group => ({ value: group.mainGroupId, label: group.mainGroupName }))}
                    value={formData.mainGroupId || ''}
                    onChange={val => handleChange('mainGroupId', val)}
                    placeholder="Ana Grup Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                  />
                  {errors.mainGroupId && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.mainGroupId}
                    </div>
                  )}
                </div>

                {/* Sub Main Group */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Alt Ana Grup <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={subMainGroups.map(sub => ({ value: sub.subMainGroupId, label: sub.subMainGroupName }))}
                    value={formData.subMainGroupId || ''}
                    onChange={val => handleChange('subMainGroupId', val)}
                    placeholder="Alt Ana Grup Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                    disabled={!formData.mainGroupId}
                  />
                  {errors.subMainGroupId && (
                    <div className="flex items-center mt-1 text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.subMainGroupId}
                    </div>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Kategori
                  </label>
                  <SearchableSelect
                    options={categories.map(category => ({ value: category.categoryId, label: category.categoryName }))}
                    value={formData.categoryId || ''}
                    onChange={val => handleChange('categoryId', val)}
                    placeholder="Kategori Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Durum
                  </label>
                  <select
                    value={formData.isActive ? 'ACTIVE' : 'INACTIVE'}
                    onChange={(e) => handleChange('isActive', e.target.value === 'ACTIVE')}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:text-white"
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
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                    <Barcode className="w-4 h-4 mr-2 text-gray-500" />
                    Barkodlar
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Bir ürünün birden fazla barkodu olabilir. Ana barkodu işaretleyin.
                  </p>
                </div>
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
                  <div key={index} className="flex items-start space-x-3 bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                    {/* Master Checkbox */}
                    <div className="flex flex-col items-center pt-7">
                      <div className="relative group">
                        <input
                          type="radio"
                          name="masterBarcode"
                          checked={barcode.barcodeMaster || false}
                          onChange={(e) => {
                            if (e.target.checked) updateBarcode(index, 'barcodeMaster', true);
                          }}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 cursor-pointer"
                          title="Ana Barkod"
                        />
                        <span className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                          Ana Barkod
                        </span>
                      </div>
                      {barcode.barcodeMaster && (
                        <span className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">Ana</span>
                      )}
                    </div>

                    {/* Barcode Value */}
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Barkod Numarası {barcode.barcodeMaster && <span className="text-blue-600 dark:text-blue-400">(Ana)</span>}
                      </label>
                      <input
                        type="text"
                        value={barcode.barcodeValue}
                        onChange={(e) => updateBarcode(index, 'barcodeValue', e.target.value)}
                        placeholder="Barkod numarasını girin"
                        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 dark:bg-gray-800 dark:text-white ${
                          errors[`barcode_${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {errors[`barcode_${index}`] && (
                        <div className="flex items-center mt-1 text-xs text-red-600">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          {errors[`barcode_${index}`]}
                        </div>
                      )}
                    </div>

                    {/* Barcode Type */}
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Barkod Tipi
                      </label>
                      <select
                        value={barcode.barcodeTypeId}
                        onChange={(e) => updateBarcode(index, 'barcodeTypeId', e.target.value)}
                        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 dark:bg-gray-800 dark:text-white ${
                          errors[`barcode_type_${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        <option value="">Barkod Tipi Seçiniz</option>
                        {barcodeTypes.map(type => (
                          <option key={type.barcodeTypeId} value={type.barcodeTypeId}>
                            {type.barcodeTypeName}
                          </option>
                        ))}
                      </select>
                      {errors[`barcode_type_${index}`] && (
                        <div className="flex items-center mt-1 text-xs text-red-600">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          {errors[`barcode_type_${index}`]}
                        </div>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => removeBarcode(index)}
                      className="text-red-600 hover:text-red-800 p-1 mt-6 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                      title="Barkodu sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {(formData.barcodes || []).length === 0 && (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
                    <Barcode className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Henüz barkod eklenmedi</p>
                    <p className="text-xs mt-1">Yukarıdaki "Barkod Ekle" butonuna tıklayın</p>
                  </div>
                )}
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
                  <div key={index} className="flex items-start space-x-3 bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fiyat Listesi
                      </label>
                      <select
                        value={price.priceListId || ''}
                        onChange={(e) => updatePrice(index, 'priceListId', e.target.value)}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:text-white"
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
                        Fiyat ({price.currency || 'TRY'})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={price.stockPrice || 0}
                        onChange={(e) => updatePrice(index, 'stockPrice', Number(e.target.value))}
                        placeholder="0.00"
                        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:bg-gray-800 dark:text-white ${
                          errors[`price_${index}`] ? 'border-red-500 bg-red-50' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {errors[`price_${index}`] && (
                        <div className="flex items-center mt-1 text-xs text-red-600">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          {errors[`price_${index}`]}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removePrice(index)}
                      className="text-red-600 hover:text-red-800 p-1 mt-6 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                      title="Fiyatı sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {(formData.priceDefinitions || []).length === 0 && (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Henüz fiyat eklenmedi</p>
                    <p className="text-xs mt-1">Yukarıdaki "Fiyat Ekle" butonuna tıklayın</p>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              İptal
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              {loading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              )}
              <Save className="w-4 h-4 mr-2" />
              {initialData ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default StockModal;
