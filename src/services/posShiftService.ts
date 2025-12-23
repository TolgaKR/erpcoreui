import { apiRequestWithHeaders } from './api';
import { PosShiftRequestDto, PosShiftResponseDto } from '../types/posShift';

const API_URL = '/v1/trade/shifts';

// Vardiya başlat
export const startShift = (request: PosShiftRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  
  return apiRequestWithHeaders<PosShiftResponseDto>(`${API_URL}/start`, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Vardiya bitir
export const endShift = (shiftId: string, request: PosShiftRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  
  return apiRequestWithHeaders<PosShiftResponseDto>(`${API_URL}/end/${shiftId}`, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Açık vardiya kontrol et
export const checkActiveShift = (terminalId: string, userId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  
  return apiRequestWithHeaders<PosShiftResponseDto>(`${API_URL}/check?terminalId=${terminalId}&userId=${userId}`, {
    method: 'GET',
  }, headers);
};

// Tarih aralığına göre vardiya raporlarını getir (Z Raporu için)
export const getShiftReports = (companyId: string, date: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  
  return apiRequestWithHeaders<PosShiftResponseDto[]>(`${API_URL}/reports?companyId=${companyId}&date=${date}`, {
    method: 'GET',
  }, headers);
};

// Şirket bazında tüm vardiyaları getir
export const getAllShiftsByCompany = (companyId: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  
  return apiRequestWithHeaders<PosShiftResponseDto[]>(`${API_URL}/company/${companyId}`, {
    method: 'GET',
  }, headers);
};









