// Kar/Zarar Raporu (Profit & Loss Report) type definitions

export interface ProfitLossReportDto {
  category: string; // REVENUE (Gelir), EXPENSE (Gider), etc.
  categoryName: string;
  subCategory?: string;
  subCategoryName?: string;
  accountCode?: string;
  accountName?: string;
  amount: number; // Tutar
  currencyCode: string;
  percentage?: number; // Yüzde
  branchId?: string;
  branchName?: string;
}























