import { apiRequestWithHeaders } from './api';
import { QuickSaleRequestDto, QuickSaleResponseDto } from '../types/quickSale';

const API_URL = '/v1/trade/quick-sales';

// Hızlı satış işlemini gerçekleştir
export const processQuickSale = (request: QuickSaleRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<QuickSaleResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Hızlı iade işlemini gerçekleştir
export const processQuickReturn = (request: QuickSaleRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<QuickSaleResponseDto>(`${API_URL}/return`, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

