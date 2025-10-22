export interface UnitRequestDto {
  unitId?: string;
  unitCode: string;
  unitName: string;
  unitUniversalName?: string;
  isActive: boolean;
}

export interface UnitResponseDto {
  unitId: string;
  unitCode: string;
  unitName: string;
  unitUniversalName?: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  createdUserId: string;
  updatedUserId: string;
}






