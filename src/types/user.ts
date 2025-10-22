export interface UserRequestDto {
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
  userRoleId: string;
  subMenuId: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}

export interface UserPasswordUpdateDto {
  [key: string]: string;
}

