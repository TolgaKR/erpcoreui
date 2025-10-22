export interface Employee {
  employeeId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  employeeTypeId?: string;
  employeeTypeName?: string;
  employeeTypeCode?: string;
  employeeCode: string;
  employeeName: string;
  employeeSurname: string;
  taxofficeNumber?: string;
  employeeSalary?: number;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
  fullName: string; // Computed field
}

export interface EmployeeRequestDto {
  employeeCode: string;
  employeeName: string;
  employeeSurname: string;
  taxofficeNumber?: string;
  employeeSalary?: number;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string;
  employeeTypeId?: string;
}

export interface EmployeeResponseDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeSurname: string;
  taxofficeNumber?: string;
  employeeSalary?: number;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  employeeTypeId?: string;
  employeeTypeName?: string;
  employeeTypeCode?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
  fullName: string; // Computed field
}




















