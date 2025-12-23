export interface UnitRequestDto {
  unitId?: string;
  unitCode: string;
  unitName: string;
  unitUniversalName?: string;
  isActive: boolean;
}

export interface UnitResponseDto {
  unitId: string;
  id?: string; // Alias for unitId
  unitCode: string;
  unitName: string;
  unitUniversalName?: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  createdUserId: string;
  updatedUserId: string;
}






