export interface PurchaseOrderRequestDto {
  orderId?: string;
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
  items: PurchaseOrderItemRequestDto[];
}

export interface PurchaseOrderItemRequestDto {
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

export interface PurchaseOrderResponseDto {
  orderId: string;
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
  documentType: 'PURCHASE_ORDER';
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
  items?: PurchaseOrderItemResponseDto[];
}

export interface PurchaseOrderItemResponseDto {
  itemTransactionId: string;
  referenceId: string;
  referenceType: 'PURCHASE_ORDER';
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



































