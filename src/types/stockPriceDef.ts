export interface StockPriceDefRequestDto {
  companyId: string;
  branchId: string;
  subMenuId?: string; // Make optional to match usage
  priceListId?: string; // Make optional to match usage
  stockCardId: string;
  unitId: string;
  priceOrder: number;
  stockPrice: number;
  isActive: boolean;
  currency: string;
  priceType: string;
}

export interface StockPriceDefResponseDto {
  priceId: string;
  priceListId?: string; // Backend'de nullable olabilir
  priceListName?: string; // Backend'de nullable olabilir
  stockCardId?: string; // Backend'de nullable olabilir
  stockCardCode?: string; // Backend'de nullable olabilir
  companyId?: string;
  companyName?: string;
  branchId?: string;
  branchName?: string;
  subMenuId?: string;
  subMenuName?: string;
  unitId?: string;
  unitName?: string;
  priceOrder: number;
  stockPrice: number; // Backend'de BigDecimal ama frontend'de number olarak gelir
  isActive: boolean;
  currency: string;
  priceType: string;
  creationDate: string; // Backend'de LocalDateTime ama JSON'da string olarak gelir
  updateDate: string; // Backend'de LocalDateTime ama JSON'da string olarak gelir
}






