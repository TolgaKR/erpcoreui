export interface Employee {
  employeeId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  employeeTypeId?: string;
  employeeTypeName?: string;
  employeeTypeCode?: string;
  employeeCode: string;
  employeeName: string;
  employeeSurname: string;
  taxofficeNumber?: string;
  employeeSalary?: number;
  email?: string; // Yeni eklendi
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
  fullName: string; // Computed field
  subMenuId?: string; // Mevcut değildi, ekleniyor
  subMenuName?: string; // Mevcut değildi, ekleniyor
}

export interface EmployeeRequestDto {
  employeeCode: string;
  employeeName: string;
  employeeSurname: string;
  taxofficeNumber?: string;
  employeeSalary?: number;
  email?: string; // Yeni eklendi
  isActive: boolean;
  companyId: string;
  branchId: string;
  employeeTypeId?: string;
  subMenuId?: string; // Optional subMenuId
}

export interface EmployeeResponseDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeSurname: string;
  taxofficeNumber?: string;
  employeeSalary?: number;
  email?: string; // Yeni eklendi
  userId?: string; // Yeni eklendi
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  employeeTypeId?: string;
  employeeTypeName?: string;
  employeeTypeCode?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
  fullName: string; // Computed field
  subMenuId?: string; // Mevcut değildi, ekleniyor
  subMenuName?: string; // Mevcut değildi, ekleniyor
  // Sadece oluşturma anında backend'den gelebilecek ilk şifre (UI'da göstermek için)
  initialPassword?: string;
}


































































