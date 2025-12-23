// Alacak Dekontu (Credit Memo) type definitions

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
  transactionType: TransactionType; // DEBIT veya CREDIT (Alacak Dekontu için CREDIT)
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

export interface CreditMemoRequestDto {
  companyId: string;
  branchId: string;
  currencyId: string;
  documentNo?: string;
  date: string; // LocalDateTime as ISO string
  description?: string;
  businessCenterId?: string; // İş Merkezi
  lines: FinanceLineRequestDto[]; // Kalemler (Alacak Dekontu kalemleri)
}

export interface CreditMemoResponseDto {
  memoId: string;
  companyId: string;
  branchId: string;
  currencyId: string;
  currencyCode: string;
  documentNo: string;
  date: string; // LocalDateTime as ISO string
  description: string;
  businessCenterId?: string; // İş Merkezi
  totalAmount: number;
  createdUserId: string;
  creationDate: string; // LocalDateTime as ISO string
  lines?: FinanceLineResponseDto[]; // Kalemler (detay)
}

// Target Type Display Names (Turkish)
export const FinanceTargetTypeNames: Record<FinanceTargetType, string> = {
  [FinanceTargetType.ACCOUNT]: 'Cari Hesap',
  [FinanceTargetType.COST_CARD]: 'Masraf Kartı'
};






























