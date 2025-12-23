export interface CostMainGroup {
  mainGroupId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId: string;
  subMenuName: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface CostMainGroupRequestDto {
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string; // Optional subMenuId
}

export interface CostMainGroupResponseDto {
  mainGroupId: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string; // Optional subMenuId
  subMenuName?: string; // Optional subMenuName
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}





