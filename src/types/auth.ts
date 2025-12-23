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
}

// Auth Response DTOs
export interface AuthLoginResponseDto {
  token: string;
  userId: string;
  username: string;
  branchId: string;
  companyId: string;
  role?: 'ADMIN' | 'USER';
  authorizedMenuCodes: string[];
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
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}

// JWT Response DTO
export interface JwtResponseDto {
  token: string;
  userId: string;
  username: string;
  branchId: string;
  companyId: string;
  role?: 'ADMIN' | 'USER';
  authorizedMenuCodes: string[];
}

// Frontend User Type
export interface User {
  id: string;
  userId?: string; // Alias for id
  username: string;
  userName: string;
  userSurname: string;
  userCode: string;
  userUsername: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  userDepartmentId: string;
  department?: string; // Department name
  token?: string;
  role?: 'ADMIN' | 'USER';
  authorizedMenuCodes: string[];
} 