// Borç Raporu (Payables Report) type definitions

export interface PayablesReportDto {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType?: string;
  documentType: string; // PURCHASE_INVOICE, PURCHASE_WAYBILL, DEBIT_MEMO, etc.
  documentNo?: string;
  date: string; // LocalDateTime as ISO string
  debit: number; // Borç
  credit: number; // Alacak
  balance: number; // Bakiye
  currencyCode: string;
  description?: string;
  branchId?: string;
  branchName?: string;
  dueDate?: string; // Vade tarihi
}























