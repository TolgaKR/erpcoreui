export interface StockCategoryRequestDto {
  categoryCode: string;
  categoryName: string;
  isActive: boolean;
  stockSubMainGroupId: string;
  companyId: string;
  branchId: string;
}

export interface StockCategoryResponseDto {
  categoryId: string;
  categoryCode: string;
  categoryName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  stockSubMainGroupId: string;
  stockSubMainGroupName: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}






