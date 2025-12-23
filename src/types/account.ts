import type { AccountAddressRequestDto } from './accountAddress';

export interface Account {
  accountId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  mainGroupId?: string;
  mainGroupName?: string;
  taxOfficeId?: string;
  taxOfficeName?: string;
  accountCode: string;
  accountName: string;
  accountSurname: string;
  taxofficeNumber?: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
  // addresses: AccountAddress[]; // Eğer AccountAddress için de bir model tanımlanırsa eklenecek
}

export interface AccountRequestDto {
  accountCode: string;
  accountName: string;
  accountSurname: string;
  taxofficeNumber?: string;
  isActive: boolean;
  companyId?: string; // Optional - will come from token
  branchId?: string;  // Optional - will come from token
  subMenuId?: string;
  mainGroupId?: string;
  taxOfficeId?: string;
  /**
   * Frontend helper: When creating a new account, you can collect multiple addresses in the modal.
   * Backend account endpoint may ignore this field; we also create addresses via AccountAddressService.
   */
  addresses?: Array<AccountAddressRequestDto & { accountAddressId?: string }>;
}

export interface AccountResponseDto {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountSurname: string;
  taxofficeNumber?: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  mainGroupId?: string;
  mainGroupName?: string;
  taxOfficeId?: string;
  taxOfficeName?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}






