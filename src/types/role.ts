export interface RoleRequestDto {
  roleCode: string;
  roleName: string;
  authorityCode: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId: string;
}

export interface RoleResponseDto {
  roleId: string;
  roleCode: string;
  roleName: string;
  authorityCode: string;
  isActive: boolean;
  companyId?: string;
  branchId?: string;
  subMenuId?: string;
  createdUserId?: string;
  creationDate?: string; // LocalDateTime karşılığı olarak string kullanıyoruz
  updatedUserId?: string;
  updateDate?: string; // LocalDateTime karşılığı olarak string kullanıyoruz
}






