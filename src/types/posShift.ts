// POS Vardiya (Shift) Yönetimi TypeScript Tanımları

export interface PosShiftRequestDto {
  terminalId: string;
  userId: string;
  cashAmount: number; // Açılış/Kapanış kasadaki para miktarı
}

export interface PosShiftResponseDto {
  shiftId: string;
  
  companyId?: string;
  companyName?: string;
  
  terminalId?: string;
  terminalName?: string;
  
  userId?: string;
  userName?: string;
  
  status: 'OPEN' | 'CLOSED';
  
  startTime?: string;
  endTime?: string;
  
  openingCash: number;    // Sabah kasada olan para
  closingCash?: number;   // Akşam kasadaki para
  cashDifference?: number; // Fark (açık/fazla)
  
  createdUserId?: string;
  creationDate?: string;
}


















