import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Plus, AlertCircle } from 'lucide-react';
import { PurchaseOrderRequestDto, PurchaseOrderItemRequestDto, PurchaseOrderResponseDto } from '../../types/purchaseOrder';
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

interface PurchaseOrderModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: PurchaseOrderRequestDto) => void;
  initialData: PurchaseOrderResponseDto | null;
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
}

const PurchaseOrderModal: React.FC<PurchaseOrderModalProps> = ({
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
}) => {
  const [formData, setFormData] = useState<PurchaseOrderRequestDto>({
    companyId: companyId,
    branchId: branchId,
    accountId: '',
    currencyId: '',
    documentNo: '',
    date: new Date().toISOString().slice(0, 16),
    validityDays: 30,
    status: 'OPEN',
    items: [],
  });

  const [currentItem, setCurrentItem] = useState<PurchaseOrderItemRequestDto>({
    itemId: '',
    itemType: 'STOCK',
    quantity: 1,
    unitId: '',
    unitPrice: 0,
    taxRate: 20,
    description: '',
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        const formattedDate = initialData.date 
          ? new Date(initialData.date).toISOString().slice(0, 16)
          : new Date().toISOString().slice(0, 16);
        
        // 🛠️ SANITIZATION & FILTERING
        const sanitizedWarehouseId = warehouses.some(w => w.warehouseId === initialData.warehouseId) 
          ? initialData.warehouseId 
          : undefined;

        const sanitizedItems = initialData.items?.map(item => {
          let sanitizedItemId = item.itemId;
          if (item.itemType === 'STOCK') {
            if (!stocks.some(s => s.stockCardId === item.itemId)) {
              console.warn(`⚠️ INVALID STOCK ID: "${item.itemId}"`);
              sanitizedItemId = '';
            }
          } else if (item.itemType === 'SERVICE') {
            if (!services.some(s => s.serviceCardId === item.itemId)) {
              console.warn(`⚠️ INVALID SERVICE ID: "${item.itemId}"`);
              sanitizedItemId = '';
            }
          } else if (item.itemType === 'COST') {
            if (!costs.some(c => c.costCardId === item.itemId)) {
              console.warn(`⚠️ INVALID COST ID: "${item.itemId}"`);
              sanitizedItemId = '';
            }
          }

          let sanitizedItemWarehouseId = item.warehouseId;
          if (item.warehouseId && !warehouses.some(w => w.warehouseId === item.warehouseId)) {
            console.warn(`⚠️ INVALID WAREHOUSE ID in item: "${item.warehouseId}"`);
            sanitizedItemWarehouseId = undefined;
          }

          let sanitizedUnitId = item.unitId;
          if (item.unitId && !units.some(u => u.unitId === item.unitId)) {
            console.warn(`⚠️ INVALID UNIT ID: "${item.unitId}"`);
            sanitizedUnitId = '';
          }

          return {
            itemTransactionId: item.itemTransactionId,
            itemId: sanitizedItemId,
            itemType: item.itemType,
            itemName: item.itemName,
            warehouseId: sanitizedItemWarehouseId,
            quantity: item.quantity,
            unitId: sanitizedUnitId,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            discountRate: item.discountRate,
            discountAmount: item.discountAmount,
            description: item.description,
          };
        }).filter(item => {
          const hasValidItemId = item.itemId && item.itemId !== '';
          const hasValidUnitId = item.unitId && item.unitId !== '';
          if (!hasValidItemId || !hasValidUnitId) {
            console.warn('⚠️ BACKEND HATALI VERİ - Geçersiz item filtrelendi:', item);
            return false;
          }
          return true;
        }) || [];

        const originalItemCount = initialData.items?.length || 0;
        const validItemCount = sanitizedItems.length;
        if (originalItemCount > validItemCount) {
          const removedCount = originalItemCount - validItemCount;
          console.warn(`⚠️ Backend'den ${removedCount} geçersiz kalem silindi.`);
          setTimeout(() => {
            alert(`⚠️ UYARI: Backend'den gelen verilerde hata tespit edildi!\n\n` +
                  `${removedCount} adet geçersiz kalem otomatik olarak temizlendi.\n\n` +
                  `Lütfen formu yeniden doldurup kaydedin.`);
          }, 500);
        }
        
        setFormData({
          companyId: initialData.companyId || companyId,
          branchId: initialData.branchId || branchId,
          accountId: initialData.accountId || '',
          currencyId: initialData.currencyId || '',
          documentNo: initialData.documentNo || '',
          date: formattedDate,
          validityDays: initialData.validityDays || 30,
          status: initialData.status || 'OPEN',
          personnelId: initialData.personnelId,
          warehouseId: sanitizedWarehouseId,
          businessCenterId: initialData.businessCenterId,
          discountRate: initialData.discountRate,
          discountAmount: initialData.discountAmount,
          description: initialData.description,
          items: sanitizedItems,
        });
      } else {
        setFormData({
          companyId: companyId,
          branchId: branchId,
          accountId: '',
          currencyId: '',
          documentNo: '',
          date: new Date().toISOString().slice(0, 16),
          validityDays: 30,
          status: 'OPEN',
          items: [],
        });
      }
      
      setCurrentItem({
        itemId: '',
        itemType: 'STOCK',
        quantity: 1,
        unitId: '',
        unitPrice: 0,
        taxRate: 20,
        description: '',
      });
    }
  }, [open, initialData, companyId, branchId, warehouses, stocks, services, costs, units]);

  const handleAddItem = () => {
    if (!currentItem.itemId || !currentItem.unitId) {
      return;
    }

    // Stok tipi ise depo zorunlu (depo seçimi kalem içinde değil, üst formdan yapılır)
    if (currentItem.itemType === 'STOCK' && !formData.warehouseId) {
      alert('Stok tipi kalemler için depo seçimi zorunludur!');
      return;
    }

    const item: PurchaseOrderItemRequestDto = {
      ...currentItem,
      itemTransactionId: undefined,
      warehouseId: currentItem.itemType === 'STOCK' ? formData.warehouseId : undefined,
    };

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, item],
    }));

    setCurrentItem({
      itemId: '',
      itemType: 'STOCK',
      quantity: 1,
      unitId: '',
      unitPrice: 0,
      taxRate: 20,
      description: '',
    });
  };

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const getItemName = (itemId: string, itemType: 'STOCK' | 'SERVICE' | 'COST') => {
    if (itemType === 'STOCK') {
      return stocks.find(s => s.stockCardId === itemId)?.stockName || itemId;
    } else if (itemType === 'SERVICE') {
      return services.find(s => s.serviceCardId === itemId)?.serviceName || itemId;
    } else {
      return costs.find(c => c.costCardId === itemId)?.costName || itemId;
    }
  };

  const calculateItemTotal = (item: PurchaseOrderItemRequestDto) => {
    const grossAmount = item.quantity * item.unitPrice;
    const discountAmount = item.discountAmount || 0;
    const discountRate = item.discountRate || 0;
    const discount = discountAmount > 0 ? discountAmount : (grossAmount * discountRate / 100);
    const netAmount = grossAmount - discount;
    const taxAmount = netAmount * (item.taxRate / 100);
    return netAmount + taxAmount;
  };

  const calculateTotals = () => {
    let totalWithoutTax = 0;
    let totalTax = 0;
    let totalAmount = 0;

    formData.items.forEach(item => {
      const grossAmount = item.quantity * item.unitPrice;
      const discountAmount = item.discountAmount || 0;
      const discountRate = item.discountRate || 0;
      const discount = discountAmount > 0 ? discountAmount : (grossAmount * discountRate / 100);
      const netAmount = grossAmount - discount;
      const taxAmount = netAmount * (item.taxRate / 100);
      
      totalWithoutTax += netAmount;
      totalTax += taxAmount;
      totalAmount += (netAmount + taxAmount);
    });

    return { totalWithoutTax, totalTax, totalAmount };
  };

  const totals = calculateTotals();

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-[99999]"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-[90%] md:w-[75%] lg:w-[850px] xl:w-[950px] bg-white dark:bg-gray-800 shadow-2xl z-[99999] transform transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-gray-800 dark:to-gray-900 px-5 py-3.5 flex items-center justify-between z-10 shadow-md">
          <div>
            <h2 className="text-base font-semibold text-white">
              {initialData ? 'Alış Siparişi Düzenle' : 'Yeni Alış Siparişi'}
            </h2>
            <p className="text-xs text-gray-200 mt-0.5">Alış siparişi bilgilerini doldurun ve kaydedin</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            disabled={loading}
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Header Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cari Kart <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.accountId}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                required
              >
                <option value="">Seçiniz</option>
                {accounts.map(account => (
                  <option key={account.accountId} value={account.accountId}>
                    {account.accountName}
                  </option>
                ))}
              </select>
              {errors.accountId && <p className="mt-1 text-xs text-red-500">{errors.accountId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Belge No <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.documentNo}
                onChange={(e) => setFormData({ ...formData, documentNo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                required
              />
              {errors.documentNo && <p className="mt-1 text-xs text-red-500">{errors.documentNo}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tarih <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Para Birimi <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.currencyId}
                onChange={(e) => setFormData({ ...formData, currencyId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                required
              >
                <option value="">Seçiniz</option>
                {currencies.map(currency => (
                  <option key={currency.currencyId} value={currency.currencyId}>
                    {currency.currencyCode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Personel
              </label>
              <select
                value={formData.personnelId || ''}
                onChange={(e) => setFormData({ ...formData, personnelId: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
              >
                <option value="">Seçiniz</option>
                {employees.map(emp => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.employeeName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                İş Merkezi
              </label>
              <select
                value={formData.businessCenterId || ''}
                onChange={(e) => setFormData({ ...formData, businessCenterId: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
              >
                <option value="">Seçiniz</option>
                {businessCenters.map(bc => (
                  <option key={bc.businessCenterId} value={bc.businessCenterId}>
                    {bc.businessCenterCode ? `${bc.businessCenterCode} - ${bc.businessCenterName}` : bc.businessCenterName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Geçerlilik (Gün)
              </label>
              <input
                type="number"
                value={formData.validityDays || 30}
                onChange={(e) => setFormData({ ...formData, validityDays: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                min="1"
              />
            </div>

            {/* Depo seçimi: sadece stok kalemi eklerken gerekli */}
            {currentItem.itemType === 'STOCK' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Depo <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.warehouseId || ''}
                  onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value || undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-slate-500 focus:border-slate-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  required
                >
                  <option value="">Seçiniz</option>
                  {warehouses.length === 0 ? (
                    <option disabled value="">
                      ⏳ Depolar yükleniyor...
                    </option>
                  ) : (
                    warehouses.map((wh, idx) => {
                      const whWithAltId = wh as WarehouseResponseDto & { id?: string };
                      const warehouseId = whWithAltId.warehouseId || whWithAltId.id || whWithAltId.warehouseCode || `temp-${idx}`;
                      const warehouseName = wh.warehouseName || 'İsimsiz Depo';
                      const warehouseCode = wh.warehouseCode || '';
                      const displayName = warehouseCode ? `${warehouseCode} - ${warehouseName}` : warehouseName;

                      return (
                        <option key={`warehouse-header-${warehouseId}-${idx}`} value={warehouseId}>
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
            )}
          </div>

          {/* Add Item Section */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">Kalem Ekle</h3>
            <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tür
                </label>
                <select
                  value={currentItem.itemType}
                  onChange={(e) => setCurrentItem({ ...currentItem, itemType: e.target.value as 'STOCK' | 'SERVICE' | 'COST', itemId: '' })}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="STOCK">Stok</option>
                  <option value="SERVICE">Hizmet</option>
                  <option value="COST">Masraf</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ürün/Hizmet
                </label>
                <select
                  value={currentItem.itemId}
                  onChange={(e) => setCurrentItem({ ...currentItem, itemId: e.target.value })}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Seçiniz</option>
                  {currentItem.itemType === 'STOCK' && stocks.map(stock => (
                    <option key={stock.stockCardId} value={stock.stockCardId}>
                      {stock.stockName}
                    </option>
                  ))}
                  {currentItem.itemType === 'SERVICE' && services.map(service => (
                    <option key={service.serviceCardId} value={service.serviceCardId}>
                      {service.serviceName}
                    </option>
                  ))}
                  {currentItem.itemType === 'COST' && costs.map(cost => (
                    <option key={cost.costCardId} value={cost.costCardId}>
                      {cost.costName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Miktar
                </label>
                <input
                  type="number"
                  value={currentItem.quantity}
                  onChange={(e) => setCurrentItem({ ...currentItem, quantity: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Birim
                </label>
                <select
                  value={currentItem.unitId}
                  onChange={(e) => setCurrentItem({ ...currentItem, unitId: e.target.value })}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Seçiniz</option>
                  {units.map(unit => (
                    <option key={unit.unitId} value={unit.unitId}>
                      {unit.unitName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Birim Fiyat
                </label>
                <input
                  type="number"
                  value={currentItem.unitPrice}
                  onChange={(e) => setCurrentItem({ ...currentItem, unitPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  KDV %
                </label>
                <select
                  value={currentItem.taxRate}
                  onChange={(e) => setCurrentItem({ ...currentItem, taxRate: parseFloat(e.target.value) })}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  {taxes.map(tax => (
                    <option key={tax.taxId} value={tax.taxRate}>
                      %{tax.taxRate}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleAddItem}
                  disabled={!currentItem.itemId || !currentItem.unitId}
                  className="w-full px-3 py-1.5 bg-slate-600 hover:bg-slate-700 text-white rounded-md text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Ekle
                </button>
              </div>
            </div>
          </div>

          {/* Items List */}
          {formData.items.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Sipariş Kalemleri</h3>
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Ürün/Hizmet</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">Miktar</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">Birim Fiyat</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">KDV %</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">Toplam</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {formData.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-2 text-xs text-gray-900 dark:text-white">
                          {getItemName(item.itemId, item.itemType)}
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-900 dark:text-white text-right">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-900 dark:text-white text-right">
                          {item.unitPrice.toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-900 dark:text-white text-right">
                          %{item.taxRate}
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-900 dark:text-white text-right font-medium">
                          {calculateItemTotal(item).toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="mt-4 flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Ara Toplam:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{totals.totalWithoutTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">KDV:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{totals.totalTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-gray-900 dark:text-white">Genel Toplam:</span>
                    <span className="text-slate-600 dark:text-slate-400">{totals.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {formData.items.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
              <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Henüz kalem eklenmedi. Yukarıdaki formdan kalem ekleyebilirsiniz.</p>
            </div>
          )}
          {/* Footer - Sticky */}
          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-5 py-3.5 flex items-center justify-end gap-3 shadow-lg">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"
              disabled={loading}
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

export default PurchaseOrderModal;

