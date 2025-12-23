// Alış Raporu (Purchase Report) type definitions

export interface PurchaseReportDto {
  stockId: string;
  stockCode: string;
  stockName: string;
  stockCategoryId?: string;
  stockCategoryName?: string;
  documentType: string; // PURCHASE_INVOICE, PURCHASE_WAYBILL, PURCHASE_ORDER, PURCHASE_PROFORMA, etc.
  documentNo?: string;
  date: string; // LocalDateTime as ISO string
  quantity: number; // Adet
  amount: number; // Tutar
  currencyCode: string;
  description?: string;
  branchId?: string;
  branchName?: string;
  accountId?: string;
  accountName?: string;
  warehouseId?: string;
  warehouseName?: string;
  // Optional - some backends may include these
  netAmount?: number;
  taxAmount?: number;
}

