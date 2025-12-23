// Satış Raporu (Sales Report) type definitions

export interface SalesReportDto {
  stockId: string;
  stockCode: string;
  stockName: string;
  stockCategoryId?: string;
  stockCategoryName?: string;
  documentType: string; // SALES_INVOICE, SALES_WAYBILL, SALES_ORDER, SALES_PROFORMA, etc.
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
}































