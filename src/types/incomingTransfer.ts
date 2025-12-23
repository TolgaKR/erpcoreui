// Gelen Havale (Incoming Transfer) type definitions

export interface IncomingTransferRequestDto {
  companyId: string;
  branchId: string;
  accountId: string; // Kimden geldi? (Müşteri)
  bankAccountId: string; // Hangi hesabımıza geldi?
  currencyId: string;
  amount: number; // Gelen tutar
  date: string; // LocalDateTime as ISO string
  documentNo?: string; // Opsiyonel Dekont No
  description?: string; // Opsiyonel Açıklama
  businessCenterId?: string; // İş Merkezi
}

export interface IncomingTransferResponseDto {
  transferId: string;
  companyId: string;
  branchId: string;
  documentNo: string;
  date: string; // LocalDateTime as ISO string
  description: string;
  
  // İlişkisel Veriler
  accountId: string;
  accountName: string; // Düzleştirme
  bankAccountId: string;
  bankAccountName: string; // Düzleştirme
  currencyId: string;
  currencyCode: string; // Düzleştirme
  amount: number;
  businessCenterId?: string; // İş Merkezi
  
  // Audit
  createdUserId: string;
  creationDate: string; // LocalDateTime as ISO string
}
































