import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, AlertCircle, FileText, Package } from 'lucide-react';
import { AccountTransactionRequestDto, ItemTransactionDto, DocumentType, ItemType } from '../../types/accountTransaction';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';
import { WarehouseResponseDto } from '../../types/warehouse';
import { StockCardResponseDto } from '../../types/stock';
import { ServiceCardResponse } from '../../services/serviceService';
import { CostCardResponseDto } from '../../types/cost';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { BusinessCenterResponseDto } from '../../types/businessCenter';

interface FormErrors {
  [key: string]: string;
}

interface SalesInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: AccountTransactionRequestDto) => void;
  initialData: AccountTransactionRequestDto | null;
  loading: boolean;
  errors: FormErrors;
  accounts: AccountResponseDto[];
  currencies: CurrencyResponseDto[];
  warehouses: WarehouseResponseDto[];
  stocks: StockCardResponseDto[];
  services: ServiceCardResponse[];
  costs: CostCardResponseDto[];
  units: UnitResponseDto[];
  taxes: TaxResponseDto[];
  businessCenters: BusinessCenterResponseDto[];
  companyId: string;
  branchId: string;
  documentType?: DocumentType; // Opsiyonel: default SALES_INVOICE
}

const SalesInvoiceModal: React.FC<SalesInvoiceModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  accounts,
  currencies,
  warehouses,
  stocks,
  services,
  costs,
  units,
  taxes,
  businessCenters,
  companyId,
  branchId,
  documentType: propDocumentType = DocumentType.SALES_INVOICE, // Default satış faturası
}) => {
  const [formData, setFormData] = useState<AccountTransactionRequestDto>({
    companyId: companyId,
    branchId: branchId,
    accountId: '',
    currencyId: '',
    documentNo: '',
    documentType: propDocumentType, // prop'tan gelen documentType'ı kullan
    date: new Date().toISOString().slice(0, 16),
    warehouseId: undefined,
    businessCenterId: undefined,
    documentCode: '',
    items: [],
  });

  const [currentItem, setCurrentItem] = useState<ItemTransactionDto>({
    itemId: '',
    itemType: ItemType.STOCK,
    quantity: 1,
    unitId: '',
    unitPrice: 0,
    taxRate: 18,
    description: '',
    warehouseId: undefined,
  });

  const getInvoiceTypeConfig = (docType: DocumentType) => {
    const isPurchase =
      docType === DocumentType.PURCHASE_INVOICE || docType === DocumentType.PURCHASE_RETURN_INVOICE;
    const isSales =
      docType === DocumentType.SALES_INVOICE || docType === DocumentType.SALES_RETURN_INVOICE;

    if (!isPurchase && !isSales) return null;

    return {
      normal: isPurchase ? DocumentType.PURCHASE_INVOICE : DocumentType.SALES_INVOICE,
      iade: isPurchase ? DocumentType.PURCHASE_RETURN_INVOICE : DocumentType.SALES_RETURN_INVOICE,
    };
  };

  // Başlık helper function (Belge Tipi seçimi ile anlık güncellenir)
  const getModalTitle = () => {
    const currentDocumentType = formData.documentType || initialData?.documentType || propDocumentType;

    switch (currentDocumentType) {
      case DocumentType.SALES_INVOICE:
        return initialData ? 'Satış Faturasını Düzenle' : 'Yeni Satış Faturası';
      case DocumentType.SALES_RETURN_INVOICE:
        return initialData ? 'Satış İade Faturasını Düzenle' : 'Yeni Satış İade Faturası';
      case DocumentType.PURCHASE_INVOICE:
        return initialData ? 'Alış Faturasını Düzenle' : 'Yeni Alış Faturası';
      case DocumentType.PURCHASE_RETURN_INVOICE:
        return initialData ? 'Alış İade Faturasını Düzenle' : 'Yeni Alış İade Faturası';
      default:
        return initialData ? 'Faturayı Düzenle' : 'Yeni Fatura';
    }
  };

  useEffect(() => {
    if (open) {
      if (initialData) {
        // Format date for datetime-local input
        const formattedDate =
          initialData.date
            ? new Date(initialData.date).toISOString().slice(0, 16)
            : new Date().toISOString().slice(0, 16);

        // warehouseId'yi doğrula ve ayarla
        const validWarehouseId = warehouses.find(
          (w) =>
            w.warehouseId === initialData.warehouseId ||
            w.warehouseCode === initialData.warehouseId
        )?.warehouseId || undefined;
        
        setFormData({
          companyId: initialData.companyId || companyId,
          branchId: initialData.branchId || branchId,
          accountId: initialData.accountId || '',
          currencyId: initialData.currencyId || '',
          documentNo: initialData.documentNo || '',
          documentType: initialData.documentType || propDocumentType, // initialData.documentType yoksa prop'tan geleni kullan
          date: formattedDate,
          warehouseId: validWarehouseId,
          businessCenterId: initialData.businessCenterId || undefined,
          documentCode: initialData.documentCode || '',
          items: initialData.items || [],
        });
      } else {
        setFormData({
          companyId: companyId,
          branchId: branchId,
          accountId: '',
          currencyId: '',
          documentNo: '',
          documentType: propDocumentType, // Yeni oluştururken de prop'tan gelen documentType'ı kullan
          date: new Date().toISOString().slice(0, 16),
          warehouseId: undefined,
          businessCenterId: undefined,
          documentCode: '',
          items: [],
        });
      }
      
      // Reset current item
      setCurrentItem({
        itemId: '',
        itemType: ItemType.STOCK,
        quantity: 1,
        unitId: '',
        unitPrice: 0,
        taxRate: 18,
        description: '',
        warehouseId: undefined,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData, open, companyId, branchId, propDocumentType]); // propDocumentType eklendi

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name === 'documentType') {
      setFormData(prev => ({ ...prev, documentType: value as DocumentType }));
      return;
    }
    
    // Boş string'i undefined'a çevir
    const finalValue = value === '' ? undefined : value;
    setFormData(prev => ({ ...prev, [name]: finalValue }));
  };

  const handleItemChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Eğer itemType değişirse, itemId'yi sıfırla
    if (name === 'itemType') {
      setCurrentItem(prev => ({ ...prev, itemType: value as ItemType, itemId: '' }));
    } else if (name === 'quantity' || name === 'unitPrice' || name === 'taxRate') {
      // Number alanları parse et
      const numValue = value === '' ? 0 : parseFloat(value);
      setCurrentItem(prev => ({ ...prev, [name]: numValue }));
    } else {
      setCurrentItem(prev => ({ ...prev, [name]: value }));
    }
  };

  const calculateItemTotals = (item: ItemTransactionDto) => {
    // Değerleri kesinlikle number'a çevir
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    const taxRate = Number(item.taxRate) || 0;
    
    const totalNet = quantity * unitPrice;
    const totalTax = (totalNet * taxRate) / 100;
    const totalAmount = totalNet + totalTax;
    
    return {
      ...item,
      quantity,
      unitPrice,
      taxRate,
      totalNet,
      totalTax,
      totalAmount,
    };
  };

  const handleAddItem = () => {
    // Validasyon kontrolleri
    if (!currentItem.itemId) {
      alert('Lütfen bir stok/hizmet/masraf seçin!');
      return;
    }
    if (!currentItem.unitId) {
      alert('Lütfen bir birim seçin!');
      return;
    }
    if (currentItem.quantity <= 0) {
      alert('Miktar 0\'dan büyük olmalıdır!');
      return;
    }
    if (currentItem.unitPrice < 0) {
      alert('Birim fiyat 0\'dan küçük olamaz!');
      return;
    }

    // Item'a form seviyesindeki warehouseId'yi ekle
    const itemWithWarehouse = {
      ...currentItem,
      warehouseId: formData.warehouseId || undefined,
    };
    
    // Stok kartı için depo zorunlu kontrolü
    if (itemWithWarehouse.itemType === ItemType.STOCK && !itemWithWarehouse.warehouseId) {
      alert('Stok kartları için depo seçimi zorunludur! Lütfen üstteki "Depo" alanından bir depo seçin.');
      return;
    }
    
    const calculatedItem = calculateItemTotals(itemWithWarehouse);
    
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, calculatedItem],
    }));

    // Reset current item
    setCurrentItem({
      itemId: '',
      itemType: ItemType.STOCK,
      quantity: 1,
      unitId: '',
      unitPrice: 0,
      taxRate: 18,
      description: '',
      warehouseId: undefined,
    });
  };

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const calculateTotals = () => {
    const totalPriceWithoutTax = formData.items.reduce((sum, item) => sum + (item.totalNet || 0), 0);
    const totalTax = formData.items.reduce((sum, item) => sum + (item.totalTax || 0), 0);
    const totalPrice = totalPriceWithoutTax + totalTax;
    
    return { totalPriceWithoutTax, totalTax, totalPrice };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const { totalPriceWithoutTax, totalTax, totalPrice } = calculateTotals();

  const getStockName = (stockId: string) => {
    const stock = stocks.find(s => s.stockId === stockId);
    return stock ? stock.stockName : stockId;
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.serviceId === serviceId);
    return service ? service.serviceName : serviceId;
  };

  const getCostName = (costId: string) => {
    const cost = costs.find(c => c.costId === costId);
    return cost ? cost.costName : costId;
  };

  const getItemName = (itemId: string, itemType: ItemType | string) => {
    switch (itemType) {
      case ItemType.STOCK:
        return getStockName(itemId);
      case ItemType.SERVICE:
        return getServiceName(itemId);
      case ItemType.COST:
        return getCostName(itemId);
      default:
        return itemId;
    }
  };

  const getUnitName = (unitId: string) => {
    const unit = units.find(u => u.unitId === unitId);
    return unit ? unit.unitName : unitId;
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-[99999]"
          onClick={onClose}
        />
      )}
      
      {/* Drawer - Kompakt boyutlar */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-[85%] md:w-[600px] lg:w-[680px] xl:w-[720px] bg-white dark:bg-gray-800 shadow-2xl z-[99999] transform transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        {/* Header - Kompakt */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-5 py-3 flex items-center justify-between z-10 shadow-md">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-white/10 backdrop-blur-sm rounded-lg">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {getModalTitle()}
              </h3>
              <p className="text-xs text-slate-200">
                Fatura bilgilerini doldurun ve kaydedin
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-1.5 hover:bg-white/10 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form - Kompakt padding */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
          {/* Fatura Başlık Bilgileri */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 flex items-center uppercase tracking-wide">
              <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Fatura Bilgileri
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Belge Kodu - EN BAŞTA */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Belge Kodu
                </label>
                <input
                  type="text"
                  name="documentCode"
                  value={formData.documentCode || ''}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>
              {/* Cari Kart */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cari Kart <span className="text-red-500">*</span>
                </label>
                <select
                  name="accountId"
                  value={formData.accountId}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  required
                >
                  <option value="">Cari Seçin</option>
                  {accounts.map((account, index) => (
                    <option key={account.accountId || `account-${index}`} value={account.accountId}>
                      {account.accountCode} - {account.accountName}
                    </option>
                  ))}
                </select>
                {errors.accountId && (
                  <p className="mt-1 text-xs text-red-600">{errors.accountId}</p>
                )}
              </div>
              {/* Belge No */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Belge No <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="documentNo"
                  value={formData.documentNo}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  required
                />
                {errors.documentNo && (
                  <p className="mt-1 text-xs text-red-600">{errors.documentNo}</p>
                )}
              </div>
              {/* Tarih */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tarih <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  required
                />
              </div>
              {/* Para Birimi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Para Birimi <span className="text-red-500">*</span>
                </label>
                <select
                  name="currencyId"
                  value={formData.currencyId}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  required
                >
                  <option value="">Para Birimi Seçin</option>
                  {currencies.map((currency, index) => (
                    <option key={currency.currencyId || `currency-${index}`} value={currency.currencyId}>
                      {currency.currencyCode} - {currency.currencyName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Belge Tipi: Normal / İade */}
              {(() => {
                const baseType = formData.documentType || initialData?.documentType || propDocumentType;
                const cfg = getInvoiceTypeConfig(baseType);
                if (!cfg) return null;

                return (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Belge Tipi
                    </label>
                    <select
                      name="documentType"
                      value={formData.documentType}
                      onChange={handleChange}
                      className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                    >
                      <option value={cfg.normal}>Normal</option>
                      <option value={cfg.iade}>İade</option>
                    </select>
                  </div>
                );
              })()}

              {/* Depo */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Depo <span className="text-orange-500 text-xs">(Stok için zorunlu)</span>
                </label>
                <select
                  name="warehouseId"
                  value={formData.warehouseId || ''}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">Depo Seçin</option>
                  {warehouses.length === 0 ? (
                    <option disabled value="">⏳ Depolar yükleniyor...</option>
                  ) : (
                    warehouses.map((wh, idx) => {
                      const warehouseId = wh.warehouseId || wh.id || wh.warehouseCode || `temp-${idx}`;
                      const warehouseName = wh.warehouseName || 'İsimsiz Depo';
                      const warehouseCode = wh.warehouseCode || '';
                      const displayName = warehouseCode ? `${warehouseCode} - ${warehouseName}` : warehouseName;
                      
                      return (
                        <option key={`warehouse-${warehouseId}-${idx}`} value={warehouseId}>
                          {displayName}
                        </option>
                      );
                    })
                  )}
                </select>
                {warehouses.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    💡 Depo bulunamadı. Lütfen "Kartlar → Depo" menüsünden oluşturun.
                  </p>
                )}
              </div>
              {/* İş Merkezi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  İş Merkezi
                </label>
                <select
                  name="businessCenterId"
                  value={formData.businessCenterId || ''}
                  onChange={handleChange}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="">İş Merkezi Seçin</option>
                  {businessCenters.map((bc, index) => (
                    <option key={bc.businessCenterId || `business-center-${index}`} value={bc.businessCenterId}>
                      {bc.businessCenterCode ? `${bc.businessCenterCode} - ${bc.businessCenterName}` : bc.businessCenterName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Kalem Ekleme Bölümü */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 flex items-center uppercase tracking-wide">
              <Package className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Kalem Ekle
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {/* Kalem Tipi - EN BAŞTA */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kalem Tipi <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="itemType"
                    value={currentItem.itemType}
                    onChange={handleItemChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  >
                    <option value={ItemType.STOCK}>Stok Kartı</option>
                    <option value={ItemType.SERVICE}>Hizmet Kartı</option>
                    <option value={ItemType.COST}>Masraf Kartı</option>
                  </select>
                </div>
                {/* Stok/Hizmet/Masraf Seç */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {currentItem.itemType === ItemType.STOCK && 'Stok Kartı'}
                    {currentItem.itemType === ItemType.SERVICE && 'Hizmet Kartı'}
                    {currentItem.itemType === ItemType.COST && 'Masraf Kartı'}
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <select
                    name="itemId"
                    value={currentItem.itemId}
                    onChange={handleItemChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  >
                    <option value="">
                      {currentItem.itemType === ItemType.STOCK && 'Stok Seçin'}
                      {currentItem.itemType === ItemType.SERVICE && 'Hizmet Seçin'}
                      {currentItem.itemType === ItemType.COST && 'Masraf Seçin'}
                    </option>
                    
                    {/* Kalem tipine göre doğru listeyi göster */}
                    {currentItem.itemType === ItemType.STOCK && stocks.map((stock, index) => (
                      <option key={stock.stockId || `stock-${index}`} value={stock.stockId}>
                        {stock.stockCode} - {stock.stockName}
                      </option>
                    ))}
                    
                    {currentItem.itemType === ItemType.SERVICE && services.map((service, index) => (
                      <option key={service.serviceId || `service-${index}`} value={service.serviceId}>
                        {service.serviceCode} - {service.serviceName}
                      </option>
                    ))}
                    
                    {currentItem.itemType === ItemType.COST && costs.map((cost, index) => (
                      <option key={cost.costId || `cost-${index}`} value={cost.costId}>
                        {cost.costCode} - {cost.costName}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Miktar */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Miktar <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={currentItem.quantity}
                    onChange={handleItemChange}
                    min="0.01"
                    step="0.01"
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  />
                </div>
                {/* Birim */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Birim <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="unitId"
                    value={currentItem.unitId}
                    onChange={handleItemChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  >
                    <option value="">Seçin</option>
                    {units.map((unit, index) => (
                      <option key={unit.unitId || `unit-${index}`} value={unit.unitId}>
                        {unit.unitName}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Birim Fiyat */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Birim Fiyat <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="unitPrice"
                    value={currentItem.unitPrice}
                    onChange={handleItemChange}
                    min="0"
                    step="0.01"
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  />
                </div>
                {/* KDV Oranı */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    KDV (%) *
                  </label>
                  <select
                    name="taxRate"
                    value={currentItem.taxRate}
                    onChange={handleItemChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  >
                    <option value="">KDV Seçin</option>
                    {taxes.filter(tax => tax.isActive).map((tax, index) => (
                      <option key={tax.taxId || `tax-${index}`} value={tax.taxRate}>
                        {tax.taxName} - %{tax.taxRate}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Açıklama */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Açıklama
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={currentItem.description || ''}
                    onChange={handleItemChange}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                  />
                </div>
                {/* Ekle Butonu */}
                <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="w-full px-2.5 py-1.5 bg-slate-600 hover:bg-slate-700 text-white rounded-md text-xs font-medium flex items-center justify-center transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Ekle
                </button>
              </div>
            </div>
          </div>

          {/* Kalem Listesi */}
          {formData.items.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-slate-50 dark:bg-slate-700">
                    <tr>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Tip</th>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Stok/Hizmet</th>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Depo</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Miktar</th>
                      <th className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Birim</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Fiyat</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">KDV%</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Net</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">KDV</th>
                      <th className="px-2.5 py-1.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">Toplam</th>
                      <th className="px-2.5 py-1.5 text-center text-xs font-medium text-slate-600 dark:text-slate-300 uppercase tracking-tight">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {formData.items.map((item, index) => {
                      const warehouse = warehouses.find(w => 
                        (w.warehouseId && w.warehouseId === item.warehouseId) ||
                        (w.warehouseCode && w.warehouseCode === item.warehouseId)
                      );
                      const warehouseName = warehouse?.warehouseName || '-';
                      
                      return (
                        <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                          <td className="px-2.5 py-1.5 text-xs text-gray-900 dark:text-white">
                            {item.itemType === ItemType.STOCK && '📦 Stok'}
                            {item.itemType === ItemType.SERVICE && '🔧 Hizmet'}
                            {item.itemType === ItemType.COST && '💰 Masraf'}
                          </td>
                          <td className="px-2.5 py-1.5 text-xs text-gray-900 dark:text-white">{getItemName(item.itemId, item.itemType)}</td>
                          <td className="px-2.5 py-1.5 text-xs text-gray-600 dark:text-gray-400">{warehouseName}</td>
                          <td className="px-2.5 py-1.5 text-xs text-right text-gray-900 dark:text-white">{item.quantity}</td>
                          <td className="px-2.5 py-1.5 text-xs text-gray-900 dark:text-white">{getUnitName(item.unitId)}</td>
                          <td className="px-2.5 py-1.5 text-xs text-right text-gray-900 dark:text-white">{item.unitPrice.toFixed(2)}</td>
                          <td className="px-2.5 py-1.5 text-xs text-right text-gray-900 dark:text-white">{item.taxRate}%</td>
                          <td className="px-2.5 py-1.5 text-xs text-right text-gray-900 dark:text-white">{item.totalNet?.toFixed(2)}</td>
                          <td className="px-2.5 py-1.5 text-xs text-right text-gray-900 dark:text-white">{item.totalTax?.toFixed(2)}</td>
                          <td className="px-2.5 py-1.5 text-xs text-right font-semibold text-slate-600 dark:text-slate-200">{item.totalAmount?.toFixed(2)}</td>
                          <td className="px-2.5 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Fatura Özeti - Kompakt */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3.5">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 flex items-center uppercase tracking-wide">
              <FileText className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Fatura Özeti
            </h4>
            <div className="space-y-1.5">
              {/* Ara Toplam (KDV Hariç) */}
              <div className="flex justify-between items-center py-1.5 border-b border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Ara Toplam (KDV Hariç)
                </span>
                <span className="text-xs font-medium text-gray-900 dark:text-white">
                  {totalPriceWithoutTax.toFixed(2)} ₺
                </span>
              </div>
              {/* KDV / Tevkifat */}
              <div className="flex justify-between items-center py-1.5 border-b border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  KDV / Tevk
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {totalTax.toFixed(2)} ₺
                </span>
              </div>
              {/* ÖTV / Teck */}
              <div className="flex justify-between items-center py-1.5 border-b border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  ÖTV / Tevk
                </span>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-500">
                  0.00 ₺
                </span>
              </div>
              {/* Yekün (Genel Toplam) */}
              <div className="flex justify-between items-center pt-2 mt-1.5 border-t-2 border-slate-200 dark:border-slate-700">
                <span className="text-xs font-semibold text-gray-900 dark:text-white uppercase tracking-wide">
                  Yekün (Genel Toplam)
                </span>
                <span className="text-base font-bold text-slate-600 dark:text-slate-400">
                  {totalPrice.toFixed(2)} ₺
                </span>
              </div>
            </div>
          </div>

          {/* Error Messages - Kompakt */}
          {formData.items.length === 0 && (
            <div className="flex items-center p-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
              Faturaya en az bir kalem eklemelisiniz.
            </div>
          )}

          {/* Footer Buttons - Kompakt */}
          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-3 flex justify-end space-x-2.5 shadow-lg">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
              disabled={loading}
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading || formData.items.length === 0}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-md text-xs font-medium inline-flex items-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white mr-1.5"></div>
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  Kaydet
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default SalesInvoiceModal;
