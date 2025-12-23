import { apiRequestWithHeaders } from './api';
import { QuickSaleProductRequestDto, QuickSaleProductResponseDto } from '../types/quickSaleProduct';

const API_URL = '/v1/trade/quick-sale-config/products';

// Kategoriye ürün ekle
export const addQuickSaleProduct = (request: QuickSaleProductRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<QuickSaleProductResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Ürün eşleştirmesini sil
export const removeQuickSaleProduct = (mappingId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${mappingId}`, {
    method: 'DELETE',
  }, headers);
};

// Kategoriye göre ürünleri getir
export const getQuickSaleProductsByCategory = (categoryId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  return apiRequestWithHeaders<QuickSaleProductResponseDto[]>(`${API_URL}/category/${categoryId}`, {}, headers);
};

