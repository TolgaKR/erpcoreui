export interface AdressCityResponseDto {
  cityId: string;  // Backend field: cityId
  adressCityId?: string;  // Deprecated - backward compatibility
  cityCode: string;
  cityName: string;
  plate: string;
  isActive: boolean;
  countryId: string;  // Backend field: countryId
  adressCountryId?: string;  // Deprecated - backward compatibility
  countryName?: string;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}






