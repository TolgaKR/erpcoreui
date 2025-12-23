export interface BusinessCenter {
  businessCenterId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  businessCenterCode: string;
  businessCenterName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface BusinessCenterRequestDto {
  businessCenterCode: string;
  businessCenterName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string;
}

export interface BusinessCenterResponseDto {
  businessCenterId: string;
  businessCenterCode: string;
  businessCenterName: string;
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


































































