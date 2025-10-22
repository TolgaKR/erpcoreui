export interface BranchRequestDto {
  branchCode: string;
  branchName: string;
  taxNumber: string;
  taxOffice: string;
  address: string;
  phoneNumber: string;
  postCode: string;
  isActive: boolean;
  companyId: string;
  parentBranchId: string;
  countryId: string;
  cityId: string;
  townId: string;
}

export interface BranchResponseDto {
  branchId: string;
  branchCode: string;
  branchName: string;
  taxNumber: string;
  taxOffice: string;
  address: string;
  phoneNumber: string;
  postCode: string;
  isActive: boolean;
  companyId: string;
  parentBranchId: string;
  countryId: string;
  cityId: string;
  townId: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}






