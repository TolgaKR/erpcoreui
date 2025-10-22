export interface UserDepartmentRequestDto {
  departmentCode: string;
  departmentName: string;
  isActive: boolean;
}

export interface UserDepartmentResponseDto {
  departmentId: string;
  departmentCode: string;
  departmentName: string;
  isActive: boolean;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}






