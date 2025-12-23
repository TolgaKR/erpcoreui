import { apiRequestWithHeaders } from './api';
import { PriceTypeRequestDto, PriceTypeResponseDto } from '../types/priceType';

const API_URL = '/v1/price-types';

export const createPriceType = (request: PriceTypeRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<PriceTypeResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

export const getAllPriceTypes = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  
  console.log('💰 Fiyat Tipleri çekiliyor...', { 
    url: API_URL, 
    companyId,
    headers 
  });
  
  return apiRequestWithHeaders<PriceTypeResponseDto[]>(API_URL, {}, headers);
};

export const getPriceTypeById = (id: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<PriceTypeResponseDto>(`${API_URL}/${id}`, {}, headers);
};

export const updatePriceType = (id: string, request: PriceTypeRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<PriceTypeResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

export const deletePriceType = (id: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  }, headers);
};









