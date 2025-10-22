export interface CountryRequestDto {
  countryCode: string;
  countryName: string;
  countryAbbreviation: string;
  isActive: boolean;
}

export interface CountryResponseDto {
  countryId: string;
  countryCode: string;
  countryName: string;
  countryAbbreviation: string;
  isActive: boolean;
  createdUserId: string;
  createdDate: string;
  updatedUserId: string;
  updatedDate: string;
}






