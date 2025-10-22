export interface BarcodeCardRequestDto {
  barcodeId: string;
  barcodeCode: string;
  barcodeMaster: boolean;
  barcodeOrder: number;
  isActive: boolean;
  companyId: string;
  branchId: string;
  subMenuId: string;
  barcodeTypeId: string;
  unitId: string;
  stockCardId: string;
}

export interface BarcodeCardResponseDto {
  barcodeId: string;
  barcodeValue: string;
  barcodeStockCode: string;
  barcodeMaster: boolean;
  barcodeOrder: number;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId: string;
  subMenuName: string;
  barcodeTypeId: string;
  barcodeTypeName: string;
  unitId: string;
  unitName: string;
  stockCardId: string;
  stockCardName: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updatedDate: string;
}


















































