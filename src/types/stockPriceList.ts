export interface StockPriceListRequestDto {
  companyId: string;
  branchId: string;
  priceListCode: string;
  priceListName: string;
  isTaxIncluded: boolean;
  isActive: boolean;
  priceDefinitions: PriceDefinitionRequestDto[];
}

export interface PriceDefinitionRequestDto {
  companyId: string;
  branchId: string;
  priceListId: string;
  stockCardId: string;
  unitId: string;
  priceOrder: number;
  stockPrice: number;
  isActive: boolean;
  currency: string;
  priceType: string;
}

export interface StockPriceListResponseDto {
  stockPriceListId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  priceListCode: string;
  priceListName: string;
  isTaxIncluded: boolean;
  isActive: boolean;
  creationDate: string;
  updateDate: string;
  priceDefinitions: PriceDefinitionResponseDto[];
}

export interface PriceDefinitionResponseDto {
  priceId: string;
  priceListId: string;
  priceListName: string;
  stockCardId: string;
  stockCardCode: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  unitId: string;
  unitName: string;
  priceOrder: number;
  stockPrice: number;
  isActive: boolean;
  currency: string;
  priceType: string;
  creationDate: string;
  updateDate: string;
}






