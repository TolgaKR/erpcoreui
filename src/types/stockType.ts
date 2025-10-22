export interface StockTypeRequestDto {
  stockTypeId?: string;
  stockTypeCode: string;
  stockTypeName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
}

export interface StockTypeResponseDto {
  stockTypeId: string;
  stockTypeCode: string;
  stockTypeName: string;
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






