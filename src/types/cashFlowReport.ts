// Nakit Akış Raporu (Cash Flow Report) type definitions

export interface CashFlowReportDto {
  cashId?: string;
  cashName?: string;
  bankAccountId?: string;
  bankAccountName?: string;
  accountType: string; // CASH, BANK_ACCOUNT
  documentType: string; // CASH_COLLECTION, CASH_PAYMENT, INCOMING_TRANSFER, OUTGOING_TRANSFER, etc.
  documentNo?: string;
  date: string; // LocalDateTime as ISO string
  amount: number;
  currencyCode: string;
  transactionType: 'IN' | 'OUT'; // Giriş / Çıkış
  description?: string;
  branchId?: string;
  branchName?: string;
  accountId?: string;
  accountName?: string;
}































