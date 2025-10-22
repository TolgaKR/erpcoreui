export interface WarehouseType {
  warehouseTypeId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  typeCode: string;
  typeName: string;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface WarehouseTypeRequestDto {
  typeCode: string;
  typeName: string;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId?: string;
}

export interface WarehouseTypeResponseDto {
  warehouseTypeId: string;
  typeCode: string;
  typeName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}


