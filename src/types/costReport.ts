// Masraf Raporu (Cost Report) type definitions

export interface CostReportDto {
  costId: string;
  costCode: string;
  costName: string;
  costMainGroupId?: string;
  costMainGroupName?: string;
  documentType: string; // CASH_PAYMENT, CASH_COLLECTION, INVOICE, etc.
  documentNo?: string;
  date: string; // LocalDateTime as ISO string
  amount: number;
  currencyCode: string;
  description?: string;
  branchId?: string;
  branchName?: string;
}
































