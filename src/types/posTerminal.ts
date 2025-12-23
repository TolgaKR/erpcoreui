/**
 * POS Terminal (Kasa Tanımlama) TypeScript Tanımları
 * 
 * ⚠️ CRITICAL: Backend DTO ile %100 uyumlu
 * Backend Package: com.klovo.erp.quicksale.dto.PosTerminalRequestDto
 * 
 * UUID FORMAT REQUIREMENT:
 * - defaultCashId: MUST BE UUID (not "KSA001 - Kasa Adı")
 * - defaultBankId: MUST BE UUID (not "BNK001 - Banka Adı")
 * - defaultWarehouseId: MUST BE UUID (not "DP001 - Depo Adı")
 * 
 * Frontend validates UUID format before sending to backend.
 */

export interface PosTerminalRequestDto {
  companyId: string;              // @NotBlank
  branchId: string;               // @NotBlank
  terminalName: string;           // @NotBlank
  defaultCashId: string;          // @NotBlank - MUST BE UUID!
  defaultBankId: string;          // @NotBlank - MUST BE UUID!
  defaultWarehouseId: string;     // @NotBlank - MUST BE UUID!
  macAddress?: string;            // Optional (Frontend sends "MANUAL")
  businessCenterId?: string;      // Optional
  defaultAccountId?: string;      // Optional (Cari)
  isActive?: boolean;             // Optional
}

/**
 * Backend Response: com.klovo.erp.quicksale.dto.PosTerminalResponseDto
 * 
 * ⚠️ BACKEND BUG DETECTED:
 * Sometimes backend sends:
 * - defaultWarehouseId = "DP001 - Merkez depo" (WRONG - should be UUID!)
 * 
 * Frontend sanitizes this by checking UUID format on load.
 * If not UUID → field is cleared → user must re-select.
 */
export interface PosTerminalResponseDto {
  terminalId: string;
  terminalName: string;
  
  companyId?: string;           // ⚠️ Often missing from backend
  companyName?: string;         // ⚠️ Often missing from backend
  
  branchId?: string;            // ⚠️ Often missing from backend
  branchName?: string;
  
  defaultCashId?: string;       // MUST BE UUID
  defaultCashName?: string;     // Display name
  
  defaultBankId?: string;       // MUST BE UUID
  defaultBankName?: string;     // Display name
  
  defaultWarehouseId?: string;  // MUST BE UUID (but sometimes backend sends "DP001 - Name" ❌)
  defaultWarehouseName?: string;// Display name

  defaultAccountId?: string;
  defaultAccountName?: string;
  
  businessCenterId?: string;
  businessCenterName?: string;
  
  isActive?: boolean;
  
  createdUserId?: string;
  creationDate?: string;
  updatedUserId?: string;
  updateDate?: string;
}

