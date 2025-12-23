export interface AccountAddress {
  accountAddressId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  accountId: string;
  accountName: string;
  accountSurname: string;
  adressCountryId?: string;
  adressCountryName?: string;
  adressCityId?: string;
  adressCityName?: string;
  adressTownId?: string;
  adressTownName?: string;
  accountadressOrder: number;
  accountAdres?: string;
  adresspostCode?: string;
  adressNumber?: string;
  adressDescription?: string;
  adressEinvoice?: string;
  adressEdispatch?: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}

export interface AccountAddressRequestDto {
  accountadressOrder: number;
  accountAdres?: string;
  adresspostCode?: string;
  adressNumber?: string;
  adressDescription?: string;
  adressEinvoice?: string;
  adressEdispatch?: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  accountId: string;
  subMenuId?: string;
  adressCountryId?: string;
  adressCityId?: string;
  adressTownId?: string;
}

export interface AccountAddressResponseDto {
  accountAddressId: string;
  accountadressOrder: number;
  accountAdres?: string;
  adresspostCode?: string;
  adressNumber?: string;
  adressDescription?: string;
  adressEinvoice?: string;
  adressEdispatch?: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  accountId: string;
  accountName: string;
  accountSurname: string;
  adressCountryId?: string;
  adressCountryName?: string;
  adressCityId?: string;
  adressCityName?: string;
  adressTownId?: string;
  adressTownName?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}


































































