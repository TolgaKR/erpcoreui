// Auth Request DTOs
export interface AuthLoginRequestDto {
  username: string;
  password: string;
}

export interface AuthRegisterRequestDto {
  userName: string;
  userSurname: string;
  userCode: string;
  userUsername: string;
  password: string;
  companyId: string;
  branchId: string;
  userDepartmentId: string;
  userRoleId: string;
  subMenuId: string;
}

// Auth Response DTOs
export interface AuthLoginResponseDto {
  token: string;
  userId: string;
  username: string;
  branchId: string;
  companyId: string;
}

export interface AuthRegisterResponseDto {
  userId: string;
  userName: string;
  userSurname: string;
  userCode: string;
  userUsername: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  userDepartmentId: string;
  userRoleId: string;
  subMenuId: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}

// Frontend User Type
export interface User {
  id: string;
  username: string;
  userName: string;
  userSurname: string;
  userCode: string;
  userUsername: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  userDepartmentId: string;
  userRoleId: string;
  subMenuId: string;
  token?: string;
} 