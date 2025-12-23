import { apiRequestWithHeaders } from './api';
import { QuickSaleCategoryRequestDto, QuickSaleCategoryResponseDto } from '../types/quickSaleCategory';

const API_URL = '/v1/trade/quick-sale-config/categories';

// Yeni kategori oluştur
export const createQuickSaleCategory = (request: QuickSaleCategoryRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<QuickSaleCategoryResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Kategoriyi güncelle
export const updateQuickSaleCategory = (categoryId: string, request: QuickSaleCategoryRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<QuickSaleCategoryResponseDto>(`${API_URL}/${categoryId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Kategoriyi sil
export const deleteQuickSaleCategory = (categoryId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${categoryId}`, {
    method: 'DELETE',
  }, headers);
};

// Şubeye göre kategorileri getir
export const getQuickSaleCategoriesByBranch = (companyId: string, branchId: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (branchId) headers['X-Branch-ID'] = branchId;
  const queryParams = new URLSearchParams({ companyId, branchId });
  return apiRequestWithHeaders<QuickSaleCategoryResponseDto[]>(`${API_URL}?${queryParams}`, {}, headers);
};

