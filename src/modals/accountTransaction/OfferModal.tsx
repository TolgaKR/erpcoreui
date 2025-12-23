import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, AlertCircle } from 'lucide-react';
import { AccountTransactionRequestDto, AccountTransactionResponseDto, ItemTransactionDto, DocumentType, ItemType } from '../../types/accountTransaction';
import { PurchaseOfferRequestDto, PurchaseOfferResponseDto, PurchaseOfferItemRequestDto } from '../../types/purchaseOffer';
import { AccountResponseDto } from '../../types/account';
import { CurrencyResponseDto } from '../../types/currency';
import { WarehouseResponseDto } from '../../types/warehouse';
import { StockCardResponseDto } from '../../types/stock';
import { ServiceCardResponse } from '../../services/serviceService';
import { CostCardResponseDto } from '../../types/cost';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { EmployeeResponseDto } from '../../types/employee';
import { BusinessCenterResponseDto } from '../../types/businessCenter';

interface FormErrors {
  [key: string]: string;
}

interface OfferModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: PurchaseOfferRequestDto) => void;
  initialData: PurchaseOfferResponseDto | AccountTransactionResponseDto | null;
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
  employees: EmployeeResponseDto[];
  businessCenters: BusinessCenterResponseDto[];
  companyId: string;
  branchId: string;
  documentType: DocumentType | string; // SALES_OFFER, PURCHASE_OFFER veya string
}

const OfferModal: React.FC<OfferModalProps> = ({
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
  employees,
  businessCenters,
  companyId,
  branchId,
  documentType,
}) => {
  const [formData, setFormData] = useState<PurchaseOfferRequestDto>({
    companyId: companyId,
    branchId: branchId,
    accountId: '',
    currencyId: '',
    documentNo: '',
    date: new Date().toISOString().slice(0, 16),
    items: [],
    dueDate: '',
    personnelId: '',
    validityDays: 30,
    status: 'OPEN',
    discountRate: 0,
    warehouseId: undefined,
    businessCenterId: undefined,
    documentCode: '',
    totalPriceWithoutTax: 0,
    totalTax: 0,
    totalPrice: 0,
    documentType: documentType as DocumentType,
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

  useEffect(() => {
    if (open) {
      if (initialData) {
        const formattedDate = initialData.date 
          ? new Date(initialData.date).toISOString().slice(0, 16)
          : new Date().toISOString().slice(0, 16);
        
        const formattedDueDate = initialData.dueDate
          ? new Date(initialData.dueDate).toISOString().slice(0, 16)
          : '';
        
        const sanitizedWarehouseId = warehouses.some(w => 
          w.warehouseId === initialData.warehouseId || 
          w.warehouseCode === initialData.warehouseId
        ) 
          ? initialData.warehouseId 
          : undefined;

        setFormData({
          companyId: initialData.companyId || companyId,
          branchId: initialData.branchId || branchId,
          accountId: initialData.accountId || '',
          currencyId: initialData.currencyId || '',
          documentNo: initialData.documentNo || '',
          date: formattedDate,
          items: initialData.items || [],
          dueDate: formattedDueDate,
          personnelId: (initialData as PurchaseOfferResponseDto).personnelId || '',
          validityDays: initialData.validityDays || 30,
          status: initialData.status || 'OPEN',
          discountRate: (initialData as PurchaseOfferResponseDto).discountRate || 0,
          warehouseId: sanitizedWarehouseId, // Use sanitizedWarehouseId here
          businessCenterId: initialData.businessCenterId || undefined,
          documentCode: initialData.documentCode || '',
          totalPriceWithoutTax: (initialData as PurchaseOfferResponseDto).totalPriceWithoutTax || 0,
          totalTax: (initialData as PurchaseOfferResponseDto).totalTax || 0,
          totalPrice: (initialData as PurchaseOfferResponseDto).totalPrice || 0,
          documentType: initialData.documentType as DocumentType,
        });
      } else {
        setFormData({
          companyId: companyId,
          branchId: branchId,
          accountId: '',
          currencyId: '',
          documentNo: '',
          date: new Date().toISOString().slice(0, 16),
          items: [],
          dueDate: '',
          personnelId: '',
          validityDays: 30,
          status: 'OPEN',
          discountRate: 0,
          warehouseId: undefined, // Ensure it's undefined for new forms if not explicitly set
          businessCenterId: undefined,
          documentCode: '',
          totalPriceWithoutTax: 0,
          totalTax: 0,
          totalPrice: 0,
          documentType: documentType as DocumentType,
        });
      }
      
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
  }, [open, initialData, companyId, branchId, documentType, warehouses]); // Add warehouses to dependency array

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value === '' ? undefined : value
    }));
  };

  const handleItemChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (name === 'itemType') {
      setCurrentItem(prev => ({
        ...prev,
        itemType: value as ItemType,
        itemId: '',
        warehouseId: (value as ItemType) === ItemType.STOCK ? prev.warehouseId : undefined, // Clear warehouseId if not stock
      }));
    } else {
      setCurrentItem(prev => ({
        ...prev,
        [name]: type === 'number' ? (value === '' ? 0 : parseFloat(value)) : value
      }));
    }
  };

  const addItem = () => {
    if (!currentItem.itemId || !currentItem.unitId) {
      alert('Lütfen kalem ve birim seçin.');
      return;
    }

    // Validate warehouseId for STOCK items
    if (currentItem.itemType === ItemType.STOCK && !currentItem.warehouseId && !formData.warehouseId) {
      alert('Stok tipi kalemler için depo seçimi zorunludur.');
      return;
    }

    const newItem: ItemTransactionDto = {
      ...currentItem,
      warehouseId: currentItem.itemType === ItemType.STOCK 
        ? (currentItem.warehouseId || formData.warehouseId)
        : undefined,
    };

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));

    setCurrentItem(prev => ({
      itemId: '',
      itemType: ItemType.STOCK,
      quantity: 1,
      unitId: '',
      unitPrice: 0,
      taxRate: 18,
      description: '',
      warehouseId: undefined, // Reset warehouseId for next item
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let totalTax = 0;

    formData.items.forEach(item => {
      const itemTotal = item.quantity * item.unitPrice;
      const itemTax = itemTotal * (item.taxRate / 100);
      subtotal += itemTotal;
      totalTax += itemTax;
    });

    // İskonto uygula
    const discountRate = Number(formData.discountRate || 0) || 0;
    const discountAmount = subtotal * (discountRate / 100);
    const afterDiscount = subtotal - discountAmount;

    // subtotal 0 ise (kalem yoksa) NaN olmaması için oranı 0 al.
    const taxRatio = subtotal > 0 ? (totalTax / subtotal) : 0;
    const finalTax = afterDiscount * taxRatio; // KDV'yi iskonto sonrası hesapla
    const grandTotal = afterDiscount + finalTax;

    return { 
      subtotal, 
      totalTax: finalTax, 
      grandTotal,
      discountAmount 
    };
  };

  const { subtotal, totalTax, grandTotal, discountAmount } = calculateTotals();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const dataToSubmit: PurchaseOfferRequestDto = {
      ...formData,
      totalPriceWithoutTax: subtotal,
      totalTax: totalTax,
      totalPrice: grandTotal,
      discountAmount: discountAmount,
    };
    onSubmit(dataToSubmit);
  };

  const handleClose = () => {
    onClose();
  };

  if (!open) return null;

  const isOfferType = documentType === DocumentType.SALES_OFFER || documentType === DocumentType.PURCHASE_OFFER;
  const modalTitle = documentType === DocumentType.SALES_OFFER ? 'Satış Teklifi' : 'Alış Teklifi';

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-[99999]"
          onClick={handleClose}
        />
      )}

      {/* Drawer - Kompakt boyutlar */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-[90%] md:w-[75%] lg:w-[850px] xl:w-[950px] bg-white dark:bg-gray-800 shadow-2xl z-[99999] transform transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-gray-800 dark:to-gray-900 px-5 py-3.5 flex items-center justify-between z-10 shadow-md">
          <div>
            <h2 className="text-base font-semibold text-white">
              {initialData ? 'Teklif Düzenle' : `Yeni ${modalTitle}`}
            </h2>
            <p className="text-xs text-gray-200 mt-0.5">
              {isOfferType ? 'Teklif bilgilerini doldurun ve kaydedin' : 'Bilgileri doldurun'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            disabled={loading}
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Teklif Bilgileri */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
            <h3 className="text-xs font-semibold text-gray-900 dark:text-white mb-3">Teklif Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Belge Kodu */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Belge Kodu
                </label>
                <input
                  type="text"
                  name="documentCode"
                  value={formData.documentCode || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                />
              </div>

              {/* Cari Kart */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Cari Kart <span className="text-red-500">*</span>
                </label>
                <select
                  name="accountId"
                  value={formData.accountId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="">Cari Seçin</option>
                  {accounts.map((account) => (
                    <option key={account.accountId} value={account.accountId}>
                      {account.accountCode} - {account.accountName}
                    </option>
                  ))}
                </select>
                {errors.accountId && <p className="text-red-500 text-xs mt-1">{errors.accountId}</p>}
              </div>

              {/* Belge No */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Belge No
                </label>
                <input
                  type="text"
                  name="documentNo"
                  value={formData.documentNo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                />
                {errors.documentNo && <p className="text-red-500 text-xs mt-1">{errors.documentNo}</p>}
              </div>

              {/* Tarih */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Tarih
                </label>
                <input
                  type="datetime-local"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                />
              </div>

              {/* Para Birimi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Para Birimi <span className="text-red-500">*</span>
                </label>
                <select
                  name="currencyId"
                  value={formData.currencyId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="">Para Birimi Seçin</option>
                  {currencies.map((currency) => (
                    <option key={currency.currencyId} value={currency.currencyId}>
                      {currency.currencyCode} - {currency.currencyName}
                    </option>
                  ))}
                </select>
                {errors.currencyId && <p className="text-red-500 text-xs mt-1">{errors.currencyId}</p>}
              </div>

              {/* Depo */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Depo (Stok için zorunlu)
                </label>
                <select
                  name="warehouseId"
                  value={formData.warehouseId || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="">Depo Seçin</option>
                  {warehouses.map((warehouse) => {
                    const warehouseKey = warehouse.warehouseId || warehouse.warehouseCode;
                    if (!warehouseKey) return null;
                    return (
                      <option key={warehouseKey} value={warehouseKey}>
                        {warehouse.warehouseCode} - {warehouse.warehouseName}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* VADE TARİHİ */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Vade Tarihi
                </label>
                <input
                  type="datetime-local"
                  name="dueDate"
                  value={formData.dueDate || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                />
              </div>

              {/* TEKLİF VEREN PERSONEL */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Teklif Veren Personel
                </label>
                <select
                  name="personnelId"
                  value={formData.personnelId || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="">Personel Seçin</option>
                  {employees.map((employee) => (
                    <option key={employee.employeeId} value={employee.employeeId}>
                      {employee.employeeCode} - {employee.employeeName} {employee.employeeSurname}
                    </option>
                  ))}
                </select>
              </div>

              {/* İŞ MERKEZİ */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  İş Merkezi
                </label>
                <select
                  name="businessCenterId"
                  value={formData.businessCenterId || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="">İş Merkezi Seçin</option>
                  {businessCenters.map((bc) => (
                    <option key={bc.businessCenterId} value={bc.businessCenterId}>
                      {bc.businessCenterCode ? `${bc.businessCenterCode} - ${bc.businessCenterName}` : bc.businessCenterName}
                    </option>
                  ))}
                </select>
              </div>

              {/* GEÇERLİLİK SÜRESİ */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Geçerlilik Süresi (Gün)
                </label>
                <input
                  type="number"
                  name="validityDays"
                  value={formData.validityDays || ''}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                />
              </div>

              {/* DURUM */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Durum
                </label>
                <select
                  name="status"
                  value={formData.status || 'OPEN'}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                >
                  <option value="OPEN">Açık</option>
                  <option value="CLOSED">Kapalı</option>
                </select>
              </div>

              {/* İSKONTO */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  İskonto (%)
                </label>
                <input
                  type="number"
                  name="discountRate"
                  value={formData.discountRate || ''}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                />
              </div>
            </div>
          </div>

          {/* Kalem Ekle Bölümü */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
            <h3 className="text-xs font-semibold text-gray-900 dark:text-white mb-3">Kalem Ekle</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Kalem Tipi */}
              <div>
                <label className="block text-xs font-medium text-gray-900 mb-1">
                  Kalem Tipi <span className="text-red-500">*</span>
                </label>
                <select
                  name="itemType"
                  value={currentItem.itemType}
                  onChange={handleItemChange}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                >
                  <option value={ItemType.STOCK}>Stok Kartı</option>
                  <option value={ItemType.SERVICE}>Hizmet Kartı</option>
                  <option value={ItemType.COST}>Masraf Kartı</option>
                </select>
              </div>

              {/* Kalem Seçimi */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {currentItem.itemType === ItemType.STOCK && 'Stok Kartı'}
                  {currentItem.itemType === ItemType.SERVICE && 'Hizmet Kartı'}
                  {currentItem.itemType === ItemType.COST && 'Masraf Kartı'}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  name="itemId"
                  value={currentItem.itemId}
                  onChange={handleItemChange}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                >
                  <option value="">
                    {currentItem.itemType === ItemType.STOCK && 'Stok Seçin'}
                    {currentItem.itemType === ItemType.SERVICE && 'Hizmet Seçin'}
                    {currentItem.itemType === ItemType.COST && 'Masraf Seçin'}
                  </option>
                  {currentItem.itemType === ItemType.STOCK &&
                    stocks.map((stock) => (
                      <option key={stock.stockId} value={stock.stockId}>
                        {stock.stockCode} - {stock.stockName}
                      </option>
                    ))}
                  {currentItem.itemType === ItemType.SERVICE &&
                    services.map((service) => (
                      <option key={service.serviceId} value={service.serviceId}>
                        {service.serviceCode} - {service.serviceName}
                      </option>
                    ))}
                  {currentItem.itemType === ItemType.COST &&
                    costs.map((cost) => (
                      <option key={cost.costId} value={cost.costId}>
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
                  value={currentItem.quantity || ''}
                  onChange={handleItemChange}
                  min="0.01"
                  step="0.01"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                />
              </div>

              {/* Birim */}
              <div>
                <label className="block text-xs font-medium text-gray-900 mb-1">
                  Birim <span className="text-red-500">*</span>
                </label>
                <select
                  name="unitId"
                  value={currentItem.unitId}
                  onChange={handleItemChange}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                >
                  <option value="">Seçin</option>
                  {units.map((unit) => (
                    <option key={unit.unitId} value={unit.unitId}>
                      {unit.unitCode} - {unit.unitName}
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
                  value={currentItem.unitPrice || ''}
                  onChange={handleItemChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                />
              </div>

              {/* KDV */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  KDV (%) <span className="text-red-500">*</span>
                </label>
                <select
                  name="taxRate"
                  value={currentItem.taxRate}
                  onChange={handleItemChange}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                >
                  <option value="">KDV Seçin</option>
                  {taxes.map((tax) => (
                    <option key={tax.taxId} value={tax.taxRate}>
                      %{tax.taxRate} - {tax.taxName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Açıklama */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Açıklama
                </label>
                <input
                  type="text"
                  name="description"
                  value={currentItem.description || ''}
                  onChange={handleItemChange}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-xs text-gray-900"
                />
              </div>
            </div>

            {/* Ekle Butonu */}
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={addItem}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-600 rounded-md hover:bg-slate-700 transition-colors"
              >
                Ekle
              </button>
            </div>
          </div>

          {/* Kalem Listesi */}
          {formData.items.length > 0 && (
            <div className="bg-white rounded border border-gray-200 overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tip</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Kalem</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Miktar</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Fiyat</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">KDV %</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Toplam</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {formData.items.map((item, index) => {
                      const itemName =
                        item.itemType === ItemType.STOCK
                          ? stocks.find((s) => s.stockId === item.itemId)?.stockName
                          : item.itemType === ItemType.SERVICE
                          ? services.find((s) => s.serviceId === item.itemId)?.serviceName
                          : costs.find((c) => c.costId === item.itemId)?.costName;

                      const itemTotal = item.quantity * item.unitPrice;

                      return (
                        <tr key={index}>
                          <td className="px-4 py-2 whitespace-nowrap text-xs text-gray-900">
                            {item.itemType === ItemType.STOCK && '📦'}
                            {item.itemType === ItemType.SERVICE && '🛠️'}
                            {item.itemType === ItemType.COST && '💰'}
                          </td>
                          <td className="px-4 py-2 text-xs text-gray-900">{itemName}</td>
                          <td className="px-4 py-2 text-xs text-right text-gray-900">{item.quantity}</td>
                          <td className="px-4 py-2 text-xs text-right text-gray-900">{item.unitPrice.toFixed(2)} ₺</td>
                          <td className="px-4 py-2 text-xs text-right text-gray-900">%{item.taxRate}</td>
                          <td className="px-4 py-2 text-xs text-right font-medium text-gray-900">{itemTotal.toFixed(2)} ₺</td>
                          <td className="px-4 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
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

          {/* Teklif Özeti */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">Teklif Özeti</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600 dark:text-gray-400">Ara Toplam (KDV Hariç)</span>
                <span className="font-semibold text-gray-900 dark:text-white">{subtotal.toFixed(2)} ₺</span>
              </div>
              {Number(formData.discountRate || 0) > 0 && (
                <div className="flex justify-between items-center text-xs text-gray-700 dark:text-gray-300">
                  <span>İskonto (%{formData.discountRate})</span>
                  <span className="font-semibold">-{discountAmount.toFixed(2)} ₺</span>
                </div>
              )}
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600 dark:text-gray-400">KDV / Tevk</span>
                <span className="font-semibold text-gray-900 dark:text-white">{totalTax.toFixed(2)} ₺</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-900 dark:text-white">Yekün (Genel Toplam)</span>
                <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{grandTotal.toFixed(2)} ₺</span>
              </div>
            </div>
          </div>

          {/* Hata Mesajları */}
          {errors.items && (
            <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-4 h-4" />
                <p className="text-xs font-medium text-red-800">{errors.items}</p>
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-5 py-3.5 flex items-center justify-end gap-3 shadow-lg">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600 disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading || formData.items.length === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-600 rounded-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {initialData ? 'Güncelle' : 'Kaydet'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default OfferModal;

