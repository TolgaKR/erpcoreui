export interface AdressCountryResponseDto {
  countryId: string;           // Backend field: countryId
  adressCountryId?: string;    // Deprecated - backward compatibility
  countryCode: string;
  countryName: string;
  countryAbbreviation?: string;
  abbreviation?: string;
  isActive: boolean;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}






