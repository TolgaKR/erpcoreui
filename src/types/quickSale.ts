// Hızlı Satış İşlemleri için TypeScript type tanımları

export enum PaymentType {
  CASH = 'CASH',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER'
}

export interface QuickSaleItemDto {
  stockId?: string;
  barcode?: string;
  unitId: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

export interface QuickSaleRequestDto {
  companyId: string;
  branchId: string;
  userId: string; // Kasiyer (User) ID
  terminalId: string; // Terminal ID eklendi (Klovo mantığı)
  businessCenterId?: string; // İş Merkezi ID (Opsiyonel)
  warehouseId: string;
  accountId: string;
  currencyId: string;
  paymentType: PaymentType;
  paymentTargetId: string;
  items: QuickSaleItemDto[];
  description?: string;
}

export interface QuickSaleResponseDto {
  success: boolean;
  message: string;
  invoiceId?: string;
  invoiceNo?: string;
  collectionNo?: string;
  totalAmount?: number;
  date?: string;
}





