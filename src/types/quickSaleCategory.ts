// Hızlı Satış Kategorileri için TypeScript type tanımları

export interface QuickSaleCategoryRequestDto {
  companyId: string;
  branchId: string;
  categoryName: string;
  buttonColor?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface QuickSaleCategoryResponseDto {
  categoryId: string;
  categoryName: string;
  buttonColor?: string;
  sortOrder?: number;
  isActive?: boolean;
  companyId?: string;
  companyName?: string;
  branchId?: string;
  branchName?: string;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}






















