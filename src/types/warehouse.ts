// Warehouse Request DTO - Backend'e gönderilecek veri
export interface WarehouseRequestDto {
  warehouseId?: string; // UUID (Frontend generate ediyor - geçici)
  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  branchCode: string;
  warehouseTypeId?: string;
  warehouseBranchId?: string;
  warehouseCountryId?: string;
  warehouseCityId?: string;
  warehouseTownId?: string;
}

// Warehouse Response DTO - Backend'den gelen veri
export interface WarehouseResponseDto {
  warehouseId: string;
  id?: string; // Alias for warehouseId
  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  companyId: string;
  companyName?: string;
  branchId: string;
  branchName?: string;
  branchCode?: string;
  warehouseTypeId?: string;
  warehouseTypeName?: string;
  warehouseBranchId?: string;
  warehouseBranchName?: string;
  warehouseCountryId?: string;
  warehouseCountryName?: string;
  warehouseCityId?: string;
  warehouseCityName?: string;
  warehouseTownId?: string;
  warehouseTownName?: string;
  createdUserCode?: string;
  creationDate?: string;
  updatedUserCode?: string;
  updateDate?: string;
}







































