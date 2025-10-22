export interface Cash {
  cashId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  cashTypeId: string;
  cashTypeName: string;
  cashTypeCode: string;
  cashCode: string;
  cashName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}

export interface CashRequestDto {
  cashCode: string;
  cashName: string;
  isActive: boolean;
  companyId?: string; // Optional - will come from token
  branchId?: string;  // Optional - will come from token
  cashTypeId: string;
  subMenuId?: string;
}

export interface CashResponseDto {
  cashId: string;
  cashCode: string;
  cashName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  cashTypeId: string;
  cashTypeName: string;
  cashTypeCode: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}






