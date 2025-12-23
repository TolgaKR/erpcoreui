export interface TaxResponseDto {
  taxId: string;
  taxCode: string;         // Vergi kodu (örn: "KDV18")
  taxName: string;         // Vergi adı (örn: "KDV %18")
  taxRate: number;         // Vergi oranı (örn: 18)
  isActive: boolean;
  companyId?: string;      // null ise sistem vergileri
  companyName?: string;    // "Sistem" veya şirket adı
  branchId?: string;
  branchName?: string;
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

export interface TaxRequestDto {
  taxId?: string;
  taxCode: string;         // Vergi kodu (zorunlu)
  taxName: string;         // Vergi adı (zorunlu)
  taxRate: number;         // Vergi oranı (zorunlu)
  isActive: boolean;       // Aktiflik durumu
  companyId?: string;      // Token'dan gelir
  branchId?: string;       // Token'dan gelir
}
