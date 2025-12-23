export interface BarcodeCardRequestDto {
  barcodeId?: string; // Optional ID for updates
  barcodeCode?: string; // Sistem takip kodu (opsiyonel - backend otomatik üretebilir)
  barcodeValue: string; // Fiziksel barkod numarası (869...) - ZORUNLU
  barcodeMaster: boolean;
  isActive: boolean;
  companyId: string;
  branchId: string;
  barcodeTypeId: string;
  unitId: string;
  stockCardId: string;
  subMenuId?: string; // Optional subMenuId
  barcodeOrder?: number; // Optional barcode order
}

export interface BarcodeCardResponseDto {
  barcodeId: string;
  barcodeCode: string; // Sistem takip kodu (BC-001)
  barcodeValue: string; // Fiziksel barkod numarası (869...) - TARANACAK OLAN
  barcodeMaster: boolean;
  isActive: boolean;
  companyId: string;
  companyName?: string;
  branchId: string;
  branchName?: string;
  barcodeTypeId: string;
  barcodeTypeName?: string;
  unitId: string;
  unitName?: string;
  stockCardId: string;
  stockCardCode?: string; // Stok kodu
  stockCardName?: string; // Stok adı
  subMenuId?: string; // Optional subMenuId
  subMenuName?: string; // Optional subMenuName
  barcodeOrder?: number; // Optional barcode order
  barcodeStockCode?: string; // Alias for stockCardCode
  createdUserId?: string;
  creationDate: string;
  updatedUserId?: string;
  updatedDate: string;
}
















































































