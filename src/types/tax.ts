export interface TaxRequestDto {
    taxId?: string;
    taxCode: string;
    taxName: string;
    taxRate: number;
    isActive: boolean;
    companyId: string;
    branchId: string;
}

export interface TaxResponseDto {
    taxId: string;
    taxCode: string;
    taxName: string;
    taxRate: number;
    isActive: boolean;
    companyId?: string | null;
    companyName?: string | null;
    branchId?: string | null;
    branchName?: string | null;
    createdUserId?: string | null;
    creationDate?: string | null;
    updatedUserId?: string | null;
    updateDate?: string | null;
}
