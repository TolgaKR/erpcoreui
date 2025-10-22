export interface AdressTownResponseDto {
  townId: string;  // Backend field: townId
  adressTownId?: string;  // Deprecated - backward compatibility
  townCode: string;
  townName: string;
  isActive: boolean;
  cityId: string;  // Backend field: cityId
  adressCityId?: string;  // Deprecated - backward compatibility
  cityName?: string;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}






