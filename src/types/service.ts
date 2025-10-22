export interface ServicePriceListRequestDto {
  companyId: string;
  branchId: string;
  serviceId: string;
  priceListCode: string;
  priceListName: string;
  isTaxIncluded: boolean;
  isActive: boolean;
  priceDefinitions: ServicePriceDefinitionRequestDto[];
}

export interface ServicePriceDefinitionRequestDto {
  companyId: string;
  branchId: string;
  serviceId: string;
  servicePrice: number;
  currency: string;
  priceType: string;
}

export interface ServicePriceListResponseDto {
  servicePriceListId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  serviceId: string;
  serviceName: string;
  priceListCode: string;
  priceListName: string;
  isTaxIncluded: boolean;
  isActive: boolean;
  creationDate: string;
  updateDate: string;
  priceDefinitions: ServicePriceDefinitionResponseDto[];
}

export interface ServicePriceDefinitionResponseDto {
  priceId: string;
  priceListId: string;
  priceListName: string;
  serviceId: string;
  serviceName: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  servicePrice: number;
  currency: string;
  priceType: string;
  creationDate: string;
  updateDate: string;
}

// Aliases for backward compatibility
export type ServicePriceListRequest = ServicePriceListRequestDto;
export type ServicePriceListResponse = ServicePriceListResponseDto;
export type ServicePriceDefRequest = ServicePriceDefinitionRequestDto;
export type ServicePriceDefResponse = ServicePriceDefinitionResponseDto;
