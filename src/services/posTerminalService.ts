import { apiRequestWithHeaders } from './api';
import { PosTerminalRequestDto, PosTerminalResponseDto } from '../types/posTerminal';

const API_URL = '/v1/terminals';

// Terminal oluştur
export const createTerminal = (request: PosTerminalRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  
  return apiRequestWithHeaders<PosTerminalResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Terminal güncelle
export const updateTerminal = (terminalId: string, request: PosTerminalRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  
  return apiRequestWithHeaders<PosTerminalResponseDto>(`${API_URL}/${terminalId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Terminal sil
export const deleteTerminal = (terminalId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  
  return apiRequestWithHeaders<void>(`${API_URL}/${terminalId}`, {
    method: 'DELETE',
  }, headers);
};

// Şirketin tüm terminallerini getir
export const getTerminalsByCompany = (companyId: string) => {
  return apiRequestWithHeaders<PosTerminalResponseDto[]>(`${API_URL}/company/${companyId}`, {
    method: 'GET',
  }, { 'X-Company-ID': companyId });
};

// Tek terminal getir
export const getTerminalById = (terminalId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  
  return apiRequestWithHeaders<PosTerminalResponseDto>(`${API_URL}/${terminalId}`, {
    method: 'GET',
  }, headers);
};


















