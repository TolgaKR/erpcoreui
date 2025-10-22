export interface StockSubMainGroupRequestDto {
  stockMainGroupId: string;
  subMainGroupCode: string;
  subMainGroupName: string;
  isActive: boolean;
  branchId: string;
  subMenuId: string;
}

export interface StockSubMainGroupResponseDto {
  subMainGroupId: string;
  subMainGroupCode: string;
  subMainGroupName: string;
  isActive: boolean;
  stockMainGroupId: string;
  stockMainGroupName: string;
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






