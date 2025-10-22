export interface EmployeeType {
  employeeTypeId: string;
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
  updatedUserCode: string;
  updateDate: string;
}

export interface EmployeeTypeRequestDto {
  typeCode: string;
  typeName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string;
}

export interface EmployeeTypeResponseDto {
  employeeTypeId: string;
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
  updatedUserCode: string;
  updateDate: string;
}



