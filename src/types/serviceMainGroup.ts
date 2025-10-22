export interface ServiceMainGroup {
  mainGroupId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface ServiceMainGroupRequestDto {
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string;
}

export interface ServiceMainGroupResponseDto {
  mainGroupId: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}


