export interface CurrencyResponseDto {
  currencyId: string;
  currencyCode: string;
  currencyName: string;
  currencySymbol?: string;
  isActive: boolean;
  companyId: string;
  createdUserId?: string;
  creationDate?: string;
}

export interface CurrencyRequestDto {
  currencyCode: string;
  currencyName: string;
  currencySymbol?: string;
  isActive: boolean;
  companyId: string;
}










































