export interface TaxOfficeRequestDto {
  taxOfficeCode: string;
  taxOfficeName: string;
  taxOfficeCodeCode?: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
}

export interface TaxOfficeResponseDto {
  taxOfficeId: string;
  taxOfficeCode: string;
  taxOfficeName: string;
  taxOfficeCodeCode?: string;
  isActive: boolean;
  companyId: string;
  companyName?: string;
  branchId: string;
  branchName?: string;
  subMenuId?: string;
  subMenuName?: string;
  createdUserId?: string;
  createdDate?: string;
  updatedUserId?: string;
  updatedDate?: string;
}


















































