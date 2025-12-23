// Çek Çıkış (Check Out) type definitions
// Backend'e göre: CheckOutRequestDto sadece header + lines içerir
// Her line FinanceLineRequestDto formatında
// Çek Çıkış: Cari BORÇLANIR (DEBIT) - Ödeme yapıldı

export enum FinanceTargetType {
  ACCOUNT = 'ACCOUNT',
  COST_CARD = 'COST_CARD'
}

export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT'
}

// Backend'deki FinanceLineRequestDto ile aynı
export interface FinanceLineRequestDto {
  targetType: FinanceTargetType; // ACCOUNT veya COST_CARD
  targetId: string; // Cari ID veya Masraf ID
  amount: number; // Tutar
  description?: string; // Açıklama (Çek detayları buraya JSON olarak eklenebilir)
  transactionType: TransactionType; // DEBIT veya CREDIT
}

// Backend'deki FinanceLineResponseDto ile aynı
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
  transactionType: TransactionType; // REQUIRED for compatibility
}

// Backend'deki CheckOutRequestDto ile aynı
export interface CheckOutRequestDto {
  companyId: string;
  branchId: string;
  currencyId: string;
  documentNo?: string; // Belge No
  date: string; // İşlem Tarihi (LocalDateTime as ISO string)
  description?: string; // Genel Açıklama
  businessCenterId?: string; // İş Merkezi
  lines: FinanceLineRequestDto[]; // Çek kalemleri (en az bir kalem olmalı)
}

// Backend'deki CheckOutResponseDto ile aynı
export interface CheckOutResponseDto {
  checkOutId: string;
  companyId: string;
  branchId: string;
  documentNo: string;
  date: string; // LocalDateTime as ISO string
  description: string;
  businessCenterId?: string; // İş Merkezi
  totalAmount: number;
  currencyId: string;
  currencyCode: string;
  createdUserId: string;
  creationDate: string; // LocalDateTime as ISO string
  lines?: FinanceLineResponseDto[]; // Kalemler (detay)
}



