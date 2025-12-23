// Account Movement Types

export enum DocumentType {
  SALES_WAYBILL = 'SALES_WAYBILL',
  PURCHASE_WAYBILL = 'PURCHASE_WAYBILL',
  SALES_RETURN_WAYBILL = 'SALES_RETURN_WAYBILL',
  PURCHASE_RETURN_WAYBILL = 'PURCHASE_RETURN_WAYBILL',
  CASH_COLLECTION = 'CASH_COLLECTION',
  CASH_PAYMENT = 'CASH_PAYMENT',
  CHECK_IN = 'CHECK_IN',
  CHECK_OUT = 'CHECK_OUT',
  PROMISSORY_NOTE_IN = 'PROMISSORY_NOTE_IN',
  PROMISSORY_NOTE_OUT = 'PROMISSORY_NOTE_OUT',
  BANK_TRANSFER_IN = 'BANK_TRANSFER_IN',
  BANK_TRANSFER_OUT = 'BANK_TRANSFER_OUT'
}

export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT'
}

export interface AccountMovementDto {
  movementId: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  documentType: DocumentType;
  documentNo: string;
  referenceDocNo?: string; // Reference document number
  date: string;
  dueDate?: string;
  transactionType: TransactionType;
  amount: number;
  debit: number; // Borç (Debit)
  credit: number; // Alacak (Credit)
  currencyCode: string;
  description?: string;
  balance: number;
}

export interface AccountBalanceDto {
  accountId: string;
  accountCode: string;
  accountName: string;
  debitTotal: number;
  creditTotal: number;
  balance: number;
  currencyCode: string;
}

// Document Type Display Names (Turkish)
export const DocumentTypeNames: Record<DocumentType, string> = {
  [DocumentType.SALES_WAYBILL]: 'Satış İrsaliyesi',
  [DocumentType.PURCHASE_WAYBILL]: 'Alış İrsaliyesi',
  [DocumentType.SALES_RETURN_WAYBILL]: 'Satış İade İrsaliyesi',
  [DocumentType.PURCHASE_RETURN_WAYBILL]: 'Alış İade İrsaliyesi',
  [DocumentType.CASH_COLLECTION]: 'Tahsilat',
  [DocumentType.CASH_PAYMENT]: 'Ödeme',
  [DocumentType.CHECK_IN]: 'Çek Girişi',
  [DocumentType.CHECK_OUT]: 'Çek Çıkışı',
  [DocumentType.PROMISSORY_NOTE_IN]: 'Senet Girişi',
  [DocumentType.PROMISSORY_NOTE_OUT]: 'Senet Çıkışı',
  [DocumentType.BANK_TRANSFER_IN]: 'Banka Girişi',
  [DocumentType.BANK_TRANSFER_OUT]: 'Banka Çıkışı'
};

// Document Type Colors
export const DocumentTypeColors: Record<DocumentType, string> = {
  [DocumentType.SALES_WAYBILL]: 'text-green-600 bg-green-50',
  [DocumentType.PURCHASE_WAYBILL]: 'text-blue-600 bg-blue-50',
  [DocumentType.SALES_RETURN_WAYBILL]: 'text-orange-600 bg-orange-50',
  [DocumentType.PURCHASE_RETURN_WAYBILL]: 'text-purple-600 bg-purple-50',
  [DocumentType.CASH_COLLECTION]: 'text-emerald-600 bg-emerald-50',
  [DocumentType.CASH_PAYMENT]: 'text-red-600 bg-red-50',
  [DocumentType.CHECK_IN]: 'text-teal-600 bg-teal-50',
  [DocumentType.CHECK_OUT]: 'text-pink-600 bg-pink-50',
  [DocumentType.PROMISSORY_NOTE_IN]: 'text-cyan-600 bg-cyan-50',
  [DocumentType.PROMISSORY_NOTE_OUT]: 'text-rose-600 bg-rose-50',
  [DocumentType.BANK_TRANSFER_IN]: 'text-indigo-600 bg-indigo-50',
  [DocumentType.BANK_TRANSFER_OUT]: 'text-amber-600 bg-amber-50'
};

