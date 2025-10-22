export interface CompanyCardRequestDto {
  companyName: string;
  companyCode: string;
  parentCompanyId: string;
  taxNumber: string;
  taxOffice: string;
  address: string;
  phoneNumber: string;
  postCode: string;
  email: string;
  website: string;
  fax: string;
  isActive: boolean;
}

export interface CompanyCardResponseDto {
  companyId: string;
  parentCompanyId: string;
  parentCompanyName: string;
  companyName: string;
  companyCode: string;
  taxNumber: string;
  taxOffice: string;
  address: string;
  phoneNumber: string;
  postCode: string;
  email: string;
  website: string;
  fax: string;
  licenceKey: string;
  licenceStartDate: string;
  licenceEndDate: string;
  productTable: string;
  priceListCode: string;
  isActive: boolean;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}






