export interface PurchaseProformaRequestDto {
  proformaId?: string;
  companyId: string;
  branchId: string;
  accountId: string;
  currencyId: string;
  personnelId?: string;
  warehouseId?: string;
  businessCenterId?: string;
  documentNo: string;
  date: string;
  validityDays?: number;
  status?: 'OPEN' | 'CLOSED' | 'CANCELLED' | 'PARTIALLY_CLOSED';
  discountRate?: number;
  discountAmount?: number;
  totalPriceWithoutTax?: number;
  totalTax?: number;
  totalPrice?: number;
  description?: string;
  items: PurchaseProformaItemRequestDto[];
}

export interface PurchaseProformaItemRequestDto {
  itemTransactionId?: string;
  itemId: string;
  itemType: 'STOCK' | 'SERVICE' | 'COST';
  itemName?: string;
  warehouseId?: string;
  quantity: number;
  unitId: string;
  unitPrice: number;
  taxRate: number;
  discountRate?: number;
  discountAmount?: number;
  totalNet?: number;
  totalTax?: number;
  totalAmount?: number;
  description?: string;
}

export interface PurchaseProformaResponseDto {
  proformaId: string;
  companyId: string;
  companyName?: string;
  branchId: string;
  branchName?: string;
  accountId: string;
  accountName?: string;
  currencyId: string;
  currencyCode?: string;
  personnelId?: string;
  personnelName?: string;
  warehouseId?: string;
  warehouseName?: string;
  businessCenterId?: string;
  businessCenterName?: string;
  documentNo: string;
  documentType: 'PURCHASE_PROFORMA';
  date: string;
  validityDays?: number;
  status: 'OPEN' | 'CLOSED' | 'CANCELLED' | 'PARTIALLY_CLOSED';
  discountRate?: number;
  discountAmount?: number;
  totalPriceWithoutTax: number;
  totalTax: number;
  totalPrice: number;
  description?: string;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
  items?: PurchaseProformaItemResponseDto[];
}

export interface PurchaseProformaItemResponseDto {
  itemTransactionId: string;
  referenceId: string;
  referenceType: 'PURCHASE_PROFORMA';
  itemId: string;
  itemType: 'STOCK' | 'SERVICE' | 'COST';
  itemName?: string;
  warehouseId?: string;
  warehouseName?: string;
  direction: 'IN';
  transactionDate: string;
  quantity: number;
  unitId: string;
  unitName?: string;
  unitPrice: number;
  taxRate: number;
  discountRate?: number;
  discountAmount?: number;
  totalNet: number;
  totalTax: number;
  totalAmount: number;
  description?: string;
}



































