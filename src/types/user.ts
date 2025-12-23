/**
 * Backend (klovo-erp) User DTO'ları
 * - Rol: userRole (ADMIN/USER)
 * - Yetkiler: authorizedMenuCodes (subMenuCode listesi)
 * - Davet akışı: mustChangePassword
 */

export interface UserRequestDto {
  userName: string;
  userSurname: string;
  userCode: string;
  userUsername: string; // e-mail/username
  password?: string; // opsiyonel (backend geçici şifre üretiyor)
  companyId: string;
  branchId: string;
  userDepartmentId?: string; // opsiyonel (backend DEFAULT_DEP atar)
}

export interface UserResponseDto {
  userId: string;
  userName: string;
  userSurname: string;
  userCode: string;
  userUsername: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  userDepartmentId: string;
  userRole?: 'ADMIN' | 'USER';
  authorizedMenuCodes?: string[];
  mustChangePassword?: boolean;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

export interface UserPasswordUpdateDto {
  newPassword: string;
}

