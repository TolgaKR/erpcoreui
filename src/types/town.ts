export interface TownRequestDto {
  townCode: string;
  townName: string;
  isActive: boolean;
  cityId: string;
}

export interface TownResponseDto {
  townId: string;
  townCode: string;
  townName: string;
  isActive: boolean;
  cityId: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}






