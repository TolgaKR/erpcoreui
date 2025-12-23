// Miktarsal Stok Durum Raporu (Stock Quantity Report) type definitions

export interface StockQuantityReportDto {
  itemId: string;
  itemName: string;
  itemCode: string;
  totalIn: number; // Toplam Giriş
  totalOut: number; // Toplam Çıkış
  netQuantity: number; // Net Miktar (Giriş - Çıkış)
}
































