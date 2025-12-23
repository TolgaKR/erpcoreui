export interface ExpenseCard {
  expenseId: string;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  expenseCode: string;
  expenseName: string;
  expensePrice?: number;
  taxRate: number;
  isActive: boolean;
  unitId: string;
  mainGroupId?: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}

export interface ExpenseCardRequestDto {
  costId?: string;
  costCode: string;
  costName: string;
  costPrice?: number;
  taxRate: number;
  isActive: boolean;
  companyId: string;
  branchId: string;
  unitId: string;
  mainGroupId?: string;
  mainGroupCode?: string; // backend cos_sm_cd expects code, not null
}

export interface ExpenseCardResponseDto {
  costId: string;
  costCode: string;
  costName: string;
  costPrice?: number;
  taxRate: number;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  unitId: string;
  unitName: string;
  mainGroupId?: string;
  mainGroupName?: string;
  mainGroupCode?: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updateDate: string;
}


