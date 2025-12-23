export interface SalesWaybillRequestDto {
  waybillId?: string;
  companyId: string;
  branchId: string;
  accountId: string;
  currencyId: string;
  personnelId?: string;
  warehouseId?: string;
  businessCenterId?: string;
  documentNo: string;
  date: string;
  totalPriceWithoutTax?: number;
  totalTax?: number;
  totalPrice?: number;
  items: SalesWaybillItemRequestDto[];
}

export interface SalesWaybillItemRequestDto {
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

export interface SalesWaybillResponseDto {
  waybillId: string;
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
  documentType: 'SALES_WAYBILL' | 'SALES_RETURN_WAYBILL';
  date: string;
  status?: 'OPEN' | 'CLOSED' | 'CANCELLED' | 'PARTIALLY_CLOSED'; // Added status field
  totalPriceWithoutTax: number;
  totalTax: number;
  totalPrice: number;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
  items?: SalesWaybillItemResponseDto[];
}

export interface SalesWaybillItemResponseDto {
  itemTransactionId: string;
  referenceId: string;
  referenceType: 'SALES_WAYBILL';
  itemId: string;
  itemType: 'STOCK' | 'SERVICE' | 'COST';
  itemName?: string;
  warehouseId?: string;
  warehouseName?: string;
  direction: 'OUT';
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




























