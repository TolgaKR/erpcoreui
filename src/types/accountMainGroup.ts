export interface AccountMainGroup {
  mainGroupId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface AccountMainGroupRequestDto {
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
}

export interface AccountMainGroupResponseDto {
  mainGroupId: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}





