import { apiRequestWithHeaders } from './api';
import { TaxRequestDto, TaxResponseDto } from '../types/tax';

const API_URL = '/taxes';

// Yeni bir vergi kaydı oluşturur. (POST /api/taxes)
export const createTax = (request: TaxRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<TaxResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Tüm vergileri listeler. (GET /api/taxes)
export const getAllTaxes = (companyId: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<TaxResponseDto[]>(API_URL, {}, headers);
};

// Mevcut bir vergi kaydını günceller. (PUT /api/taxes/{taxId})
export const updateTax = (taxId: string, request: TaxRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<TaxResponseDto>(`${API_URL}/${taxId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Bir vergi kaydını siler. (DELETE /api/taxes/{taxId})
export const deleteTax = (taxId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${taxId}`, {
    method: 'DELETE',
  }, headers);
};
