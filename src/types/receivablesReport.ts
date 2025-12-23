// Alacak Raporu (Receivables Report) type definitions

export interface ReceivablesReportDto {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType?: string;
  documentType: string; // SALES_INVOICE, SALES_WAYBILL, CREDIT_MEMO, etc.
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























