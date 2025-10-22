export interface CashType {
  cashTypeId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  typeCode: string;
  typeName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}

export interface CashTypeRequestDto {
  typeCode: string;
  typeName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string;
}

export interface CashTypeResponseDto {
  cashTypeId: string;
  typeCode: string;
  typeName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}



