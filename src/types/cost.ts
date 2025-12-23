export interface CostCard {
  costId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId: string;
  subMenuName: string;
  mainGroupId?: string;
  mainGroupName?: string;
  unitId: string;
  unitName: string;
  costCode: string;
  costName: string;
  costPrice?: number;
  taxRate: number;
  isActive: boolean;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface CostCardRequestDto {
  costId?: string;
  costCode: string;
  costName: string;
  costPrice?: number;
  taxRate: number;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId: string;
  unitId: string;
  mainGroupId?: string;
}

export interface CostCardResponseDto {
  costId: string;
  id?: string; // Alias for costId
  costCardId?: string; // Alternative ID field
  costCode: string;
  costName: string;
  costPrice?: number;
  taxRate: number;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId: string;
  subMenuName: string;
  unitId: string;
  unitName: string;
  mainGroupId?: string;
  mainGroupName?: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}


































































