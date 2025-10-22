export interface StockMainGroupRequestDto {
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
}

export interface StockMainGroupResponseDto {
  mainGroupId: string;
  mainGroupCode: string;
  mainGroupName: string;
  isActive: boolean;
  companyId?: string;
  companyName?: string;
  branchId?: string;
  branchName?: string;
  subMenuId?: string;
  subMenuName?: string;
  createdUserId?: string;
  creationDate?: string; // LocalDateTime karşılığı olarak string kullanıyoruz
  updatedUserId?: string;
  updateDate?: string; // LocalDateTime karşılığı olarak string kullanıyoruz
}






