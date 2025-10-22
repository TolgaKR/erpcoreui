export interface WarehouseResponseDto {
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  
  // Foreign Keys - Required
  companyId: string;
  branchId: string;
  
  // Foreign Keys - Optional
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
  
  // Audit fields
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

export interface WarehouseRequestDto {
  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  
  // Foreign Key IDs - Required
  companyId: string;
  branchId: string;
  branchCode: string;  // Backend için gerekli
  
  // Foreign Key IDs - Optional
  warehouseTypeId?: string;
  warehouseBranchId?: string;
  warehouseCountryId?: string;
  warehouseCityId?: string;
  warehouseTownId?: string;
}




  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  
  // Foreign Keys - Required
  companyId: string;
  branchId: string;
  
  // Foreign Keys - Optional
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
  
  // Audit fields
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

export interface WarehouseRequestDto {
  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  
  // Foreign Key IDs - Required
  companyId: string;
  branchId: string;
  branchCode: string;  // Backend için gerekli
  
  // Foreign Key IDs - Optional
  warehouseTypeId?: string;
  warehouseBranchId?: string;
  warehouseCountryId?: string;
  warehouseCityId?: string;
  warehouseTownId?: string;
}




  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  
  // Foreign Keys - Required
  companyId: string;
  branchId: string;
  
  // Foreign Keys - Optional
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
  
  // Audit fields
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

export interface WarehouseRequestDto {
  warehouseCode: string;
  warehouseName: string;
  warehouseAddress?: string;
  isActive: boolean;
  
  // Foreign Key IDs - Required
  companyId: string;
  branchId: string;
  branchCode: string;  // Backend için gerekli
  
  // Foreign Key IDs - Optional
  warehouseTypeId?: string;
  warehouseBranchId?: string;
  warehouseCountryId?: string;
  warehouseCityId?: string;
  warehouseTownId?: string;
}







