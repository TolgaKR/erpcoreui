export interface PriceTypeRequestDto {
  priceTypeCode: string;
  priceTypeName: string;
  isActive: boolean;
}

export interface PriceTypeResponseDto {
  priceTypeId: string;
  priceTypeCode: string;
  priceTypeName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId: string;
  subMenuName: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}

