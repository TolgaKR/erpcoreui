export type DocumentType = 'PURCHASE_OFFER' | 'SALES_OFFER' | 'PURCHASE_WAYBILL' | 'SALES_WAYBILL' | 'SALES_ORDER' | 'PURCHASE_ORDER' | 'SALES_PROFORMA' | 'SALES_RETURN_WAYBILL' | 'PURCHASE_RETURN_WAYBILL';

export interface PurchaseOfferRequestDto {
  offerId?: string;
  companyId: string;
  branchId: string;
  accountId: string;
  currencyId: string;
  documentType: DocumentType;
  documentCode?: string; // Alias for documentNo
  dueDate?: string; // Due date field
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
  items: PurchaseOfferItemRequestDto[];
}

export interface PurchaseOfferItemRequestDto {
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

export interface PurchaseOfferResponseDto {
  offerId: string;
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
  documentType: 'PURCHASE_OFFER';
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
  creationDate?: string; // Alias for createdDate
  lastModifiedBy?: string;
  lastModifiedDate?: string;
  items?: PurchaseOfferItemResponseDto[];
}

export interface PurchaseOfferItemResponseDto {
  itemTransactionId: string;
  referenceId: string;
  referenceType: 'PURCHASE_OFFER';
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

