// Gider Pusulası (Expenditure Receipt) type definitions

export enum FinanceTargetType {
  ACCOUNT = 'ACCOUNT',
  COST_CARD = 'COST_CARD'
}

export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT'
}

export interface FinanceLineRequestDto {
  targetType: FinanceTargetType; // ACCOUNT veya COST_CARD
  targetId: string; // Cari ID veya Masraf ID
  amount: number;
  transactionType: TransactionType; // DEBIT veya CREDIT
  description?: string;
}

export interface FinanceLineResponseDto {
  lineId: string;
  referenceId: string;
  referenceType: string;
  targetType: FinanceTargetType;
  targetId: string;
  targetName: string; // Cari Adı veya Masraf Adı
  amount: number;
  currencyCode: string;
  description?: string;
}

export interface ExpenditureReceiptRequestDto {
  companyId: string;
  branchId: string;
  businessCenterId?: string; // İş Merkezi
  currencyId: string;
  documentNo?: string; // Opsiyonel Belge/Fiş No
  date: string; // LocalDateTime as ISO string
  description?: string; // Opsiyonel Ana Açıklama
  lines: FinanceLineRequestDto[]; // Gider pusulası kalemleri (en az bir kalem olmalı)
}

export interface ExpenditureReceiptResponseDto {
  expenditureReceiptId: string;
  companyId: string;
  branchId: string;
  businessCenterId?: string; // İş Merkezi
  documentNo: string;
  date: string; // LocalDateTime as ISO string
  description: string;
  totalAmount: number;
  currencyId: string;
  currencyCode: string;
  createdUserId: string;
  creationDate: string; // LocalDateTime as ISO string
  lines?: FinanceLineResponseDto[]; // Kalemler (detay)
}

// Target Type Display Names (Turkish)
export const FinanceTargetTypeNames: Record<FinanceTargetType, string> = {
  [FinanceTargetType.ACCOUNT]: 'Cari Hesap',
  [FinanceTargetType.COST_CARD]: 'Masraf Kartı'
};



