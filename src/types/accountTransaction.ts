// Account Transaction Types

export enum DocumentType {
  SALES_INVOICE = 'SALES_INVOICE',
  SALES_RETURN_INVOICE = 'SALES_RETURN_INVOICE',
  PURCHASE_INVOICE = 'PURCHASE_INVOICE',
  PURCHASE_RETURN_INVOICE = 'PURCHASE_RETURN_INVOICE',
  SALES_WAYBILL = 'SALES_WAYBILL',
  PURCHASE_WAYBILL = 'PURCHASE_WAYBILL',
  SALES_RETURN_WAYBILL = 'SALES_RETURN_WAYBILL',
  PURCHASE_RETURN_WAYBILL = 'PURCHASE_RETURN_WAYBILL',
  SALES_OFFER = 'SALES_OFFER',
  PURCHASE_OFFER = 'PURCHASE_OFFER',
  SALES_ORDER = 'SALES_ORDER',
  PURCHASE_ORDER = 'PURCHASE_ORDER',
  SALES_PROFORMA = 'SALES_PROFORMA'
}

export enum ItemType {
  STOCK = 'STOCK',
  SERVICE = 'SERVICE',
  COST = 'COST'
}

export interface ItemTransactionDto {
  itemTransactionId?: string;
  itemId: string;
  itemType: ItemType;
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

export interface AccountTransactionRequestDto {
  accountTransactionId?: string;
  companyId: string;
  branchId: string;
  accountId: string;
  currencyId: string;
  documentType: DocumentType;
  personnelId?: string;
  warehouseId?: string;
  businessCenterId?: string;
  documentNo: string;
  documentCode?: string; // Alias for documentNo
  date: string;
  dueDate?: string;
  validityDays?: number;
  status?: 'OPEN' | 'CLOSED' | 'CANCELLED' | 'PARTIALLY_CLOSED';
  discountRate?: number;
  discountAmount?: number;
  totalPriceWithoutTax?: number;
  totalTax?: number;
  totalPrice?: number;
  description?: string;
  items: ItemTransactionDto[];
}

export interface AccountTransactionResponseDto {
  accountTransactionId: string;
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
  documentCode?: string; // Alias for documentNo
  documentType: DocumentType;
  date: string;
  dueDate?: string;
  validityDays?: number;
  status?: 'OPEN' | 'CLOSED' | 'CANCELLED' | 'PARTIALLY_CLOSED';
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
  items?: ItemTransactionDto[];
}
