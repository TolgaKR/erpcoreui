import { apiRequestWithHeaders } from './api';
import { QuickSaleSettingRequestDto, QuickSaleSettingResponseDto } from '../types/quickSaleSetting';

const API_URL = '/v1/trade/quick-sale-config/settings';

// Ayarları kaydet/güncelle
export const saveQuickSaleSettings = (request: QuickSaleSettingRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<QuickSaleSettingResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Şubeye göre ayarları getir
export const getQuickSaleSettings = (companyId: string, branchId: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (branchId) headers['X-Branch-ID'] = branchId;
  const queryParams = new URLSearchParams({ companyId, branchId });
  return apiRequestWithHeaders<QuickSaleSettingResponseDto>(`${API_URL}?${queryParams}`, {}, headers);
};

