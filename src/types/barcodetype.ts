export interface BarcodeTypeRequestDto {
    barcodeTypeId?: string;
    barcodeTypeCode: string;
    barcodeTypeName: string;
    isActive: boolean;
    companyId: string;
    branchId: string;
}

export interface BarcodeTypeResponseDto {
    barcodeTypeId: string;
    barcodeTypeCode: string;
    barcodeTypeName: string;
    isActive: boolean;
    companyId: string;
    companyName: string;
    branchId: string;
    branchName: string;
    subMenuId: string;
    subMenuName: string;
    createdUserId: string;
    createdDate: string;
    updatedUserId: string;
    updatedDate: string;
}





