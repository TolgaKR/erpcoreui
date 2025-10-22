export interface CreditCard {
  creditCardId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  bankId: string;
  bankName: string;
  bankCode: string;
  creditcardCode: string;
  creditcardName: string;
  creditcardNumber: string;
  creditcardlastDate: string;
  creditcardlastaccountDate: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}

export interface CreditCardRequestDto {
  creditcardCode: string;
  creditcardName: string;
  creditcardNumber: string;
  creditcardlastDate: string;
  creditcardlastaccountDate: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  bankId: string;
}

export interface CreditCardResponseDto {
  creditCardId: string;
  creditcardCode: string;
  creditcardName: string;
  creditcardNumber: string;
  creditcardlastDate: string;
  creditcardlastaccountDate: string;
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












