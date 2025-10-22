export interface BankAccount {
  bankAccountId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  bankId: string;
  bankName: string;
  bankCode: string;
  bankaccountCode: string;
  bankaccountName: string;
  bankaccounNumber: string;
  bankaccounIban: string;
  bankaccounSwift: string;
  bankaccountcustomerNumber: string;
  bankaccountCurrency: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}

export interface BankAccountRequestDto {
  bankaccountCode: string;
  bankaccountName: string;
  bankaccounNumber: string;
  bankaccounIban: string;
  bankaccounSwift: string;
  bankaccountcustomerNumber: string;
  bankaccountCurrency: string;
  isActive: boolean;
  companyId?: string; // Made optional
  branchId?: string;  // Made optional
  bankId: string;
  subMenuId?: string; // Already optional
}

export interface BankAccountResponseDto {
  bankAccountId: string;
  bankaccountCode: string;
  bankaccountName: string;
  bankaccounNumber: string;
  bankaccounIban: string;
  bankaccounSwift: string;
  bankaccountcustomerNumber: string;
  bankaccountCurrency: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  bankId: string;
  bankName: string;
  bankCode: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}



