// Hızlı Satış Ayarları için TypeScript type tanımları

export interface QuickSaleSettingRequestDto {
  companyId: string;
  branchId: string;
  defaultWarehouseId?: string;
  defaultCashId?: string;
  defaultBankAccountId?: string; // Kredi Kartı (POS) için banka hesabı
  defaultAccountId?: string;
  autoPrint?: boolean;
}

export interface QuickSaleSettingResponseDto {
  settingId: string;
  defaultWarehouseId?: string;
  defaultWarehouseName?: string;
  defaultCashId?: string;
  defaultCashName?: string;
  defaultBankAccountId?: string; // Kredi Kartı (POS) için banka hesabı ID
  defaultBankAccountName?: string; // Banka hesabı adı
  defaultAccountId?: string;
  defaultAccountName?: string;
  autoPrint?: boolean;
  companyId?: string;
  companyName?: string;
  branchId?: string;
  branchName?: string;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

