export interface Bank {
  bankId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  bankCityId?: string;
  bankCityName?: string;
  bankCode: string;
  bankName: string;
  bankbranchCode: string; // from DTOs
  bankbranchName: string;
  bankcityCode: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}

export interface BankRequestDto {
  bankCode: string;
  bankName: string;
  bankbranchCode: string;
  bankbranchName: string;
  bankcityCode: string;
  isActive: boolean;
  companyId?: string; // Optional - will come from token
  branchId?: string;  // Optional - will come from token
  subMenuId?: string;
  bankCityId?: string;
}

export interface BankResponseDto {
  bankId: string;
  bankCode: string;
  bankName: string;
  bankbranchCode: string;
  bankbranchName: string;
  bankcityCode: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  bankCityId?: string;
  bankCityName?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}






