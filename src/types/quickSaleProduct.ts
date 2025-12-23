// Hızlı Satış Ürün Yönetimi için TypeScript type tanımları

export interface QuickSaleProductRequestDto {
  companyId: string;
  categoryId: string;
  stockCardId: string;
  customLabel?: string;
  buttonColor?: string;
  sortOrder?: number;
}

export interface QuickSaleProductResponseDto {
  mappingId: string;
  categoryId?: string;
  categoryName?: string;
  stockCardId?: string;
  stockName?: string;
  customLabel?: string;
  unitName?: string;
  price?: number;
  buttonColor?: string;
  sortOrder?: number;
  companyId?: string;
  companyName?: string;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}






















