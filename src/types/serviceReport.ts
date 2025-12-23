// Hizmet Durum Raporu (Service Report) type definitions

export interface ServiceReportDto {
  date: string; // ISO 8601 format: "2025-12-05T15:46:00"
  documentNo: string;
  documentType: string; // SALES_INVOICE, SALES_WAYBILL, SALES_ORDER, etc.
  customerName: string;
  serviceCode: string;
  serviceName: string;
  quantity: number; // Adet
  unitPrice: number; // Birim Fiyat
  totalAmount: number; // Toplam Tutar (KDV dahil)
  currencyCode: string;
}





























