export interface CityRequestDto {
  cityCode: string;
  cityName: string;
  plate: string;
  isActive: boolean;
  countryId: string;
}

export interface CityResponseDto {
  cityId: string;
  cityCode: string;
  cityName: string;
  plate: string;
  isActive: boolean;
  countryId: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}






