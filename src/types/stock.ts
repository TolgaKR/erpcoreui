import { StockPriceDefRequestDto, StockPriceDefResponseDto } from './stockPriceDef';
import { BarcodeCardRequestDto, BarcodeCardResponseDto } from './barcode';

// Re-export for convenience
export type { BarcodeCardRequestDto, BarcodeCardResponseDto };

export interface StockCardRequestDto {
  stockId?: string;
  stockCode: string;
  stockName: string;
  stockTaxRate: number;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string; // subMenuId opsiyonel
  stockTypeId: string;
  unitId: string;
  mainGroupId?: string;
  subMainGroupId?: string;
  categoryId?: string;
  priceTypeId?: string;
  barcodeTypeId?: string;
  shelfNo?: string;
  rackNo?: string;
  barcodes?: BarcodeCardRequestDto[];
  priceDefinitions?: StockPriceDefRequestDto[];
}

export interface StockCardResponseDto {
  stockId: string;
  id?: string; // Alias for stockId
  stockCardId?: string; // Alternative ID field
  stockCode: string;
  stockName: string;
  stockTaxRate: number; // Backend'de BigDecimal, frontend'de number olarak gelir
  isActive: boolean;
  companyId?: string; // Backend'de nullable olabilir
  companyName?: string;
  branchId?: string;
  branchName?: string;
  subMenuId?: string;
  subMenuName?: string;
  stockTypeId?: string;
  stockTypeName?: string;
  unitId?: string;
  unitName?: string;
  mainGroupId?: string;
  mainGroupName?: string;
  subMainGroupId?: string;
  subMainGroupName?: string;
  categoryId?: string;
  categoryName?: string;
  priceTypeId?: string;
  priceTypeName?: string;
  barcodeTypeId?: string;
  barcodeTypeName?: string;
  shelfNo?: string;
  rackNo?: string;
  createdUserId?: string; // Backend'deki alan adıyla uyumlu
  creationDate?: string; // Backend'de LocalDateTime, JSON'da string
  updatedUserId?: string; // Backend'deki alan adıyla uyumlu  
  updateDate?: string; // Backend'de LocalDateTime, JSON'da string
  barcodes?: BarcodeCardResponseDto[];
  priceDefinitions?: StockPriceDefResponseDto[]; // Response DTO'yu kullan
}
