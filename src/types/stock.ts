import { StockPriceDefRequestDto, StockPriceDefResponseDto } from './stockPriceDef';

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

export interface BarcodeCardRequestDto {
  barcodeValue: string;
  barcodeStockCode: string; // This needs to be the stockCode from the StockCard
  barcodeMaster: boolean;
  barcodeOrder: number; // Assuming a default value or sequential order
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string; // Make subMenuId optional to match usage
  barcodeTypeId: string; // ID of the barcode type
  unitId: string; // ID of the unit
  stockCardId: string; // ID of the stock card this barcode belongs to
}

export interface StockCardResponseDto {
  stockId: string;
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

export interface BarcodeCardResponseDto {
  barcodeId: string;
  barcodeValue: string;
  barcodeStockCode: string;
  barcodeMaster: boolean;
  barcodeOrder: number;
  isActive: boolean;
  companyId: string;
  companyName?: string; // API'den gelen ek alan
  branchId: string;
  branchName?: string; // API'den gelen ek alan
  subMenuId: string;
  subMenuName?: string; // API'den gelen ek alan
  barcodeTypeId: string;
  barcodeTypeName?: string; // API'den gelen ek alan
  unitId: string;
  unitName?: string; // API'den gelen ek alan
  stockCardId: string;
  stockCardName?: string; // API'den gelen ek alan
  createdUserId?: string; // API'den gelen ek alan
  creationDate: string; // API'de "creationDate"
  updatedUserId?: string; // API'den gelen ek alan
  updatedDate: string; // API'de "updatedDate" (updateDate değil)
}
