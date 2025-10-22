import { apiRequestWithHeaders } from './api';
import { StockCardRequestDto, StockCardResponseDto } from '../types/stock.ts';

const API_URL = '/stock/stock-cards';

// Yeni bir stok kartı kaydı oluşturur. (POST /api/v1/stock-cards)
export const createStockCard = (request: StockCardRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<StockCardResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// ID'ye göre bir stok kartını getirir. (GET /api/v1/stock-cards/{stockId})
export const getStockCardById = (stockId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  return apiRequestWithHeaders<StockCardResponseDto>(`${API_URL}/${stockId}`, {}, headers);
};

// Tüm stok kartlarını listeler. (GET /api/stock/stock-cards/by-company/{companyId}/branch/{branchId})
export const getAllStockCards = (companyId: string, branchId: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (branchId) headers['X-Branch-ID'] = branchId;
  // companyId ve branchId'yi path parameter olarak gönder
  return apiRequestWithHeaders<StockCardResponseDto[]>(`${API_URL}/by-company/${companyId}/branch/${branchId}`, {}, headers);
};

// Koda göre bir stok kartı getirir. (GET /api/v1/stock-cards/by-code?stockCode=...)
export const getStockCardByCode = (stockCode: string, companyId?: string) => {
  const queryParams = new URLSearchParams({ stockCode });
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  return apiRequestWithHeaders<StockCardResponseDto>(`${API_URL}/by-code?${queryParams}`, {}, headers);
};

// Mevcut bir stok kartı kaydını günceller. (PUT /api/v1/stock-cards/{stockId})
export const updateStockCard = (stockId: string, request: StockCardRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<StockCardResponseDto>(`${API_URL}/${stockId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Bir stok kartı kaydını siler. (DELETE /api/v1/stock-cards/{stockId})
export const deleteStockCard = (stockId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${stockId}`, {
    method: 'DELETE',
  }, headers);
};

// Bir stok kartının aktiflik durumunu günceller. (PATCH /api/v1/stock-cards/{stockId}/status?isActive=...)
export const updateStockCardStatus = (stockId: string, isActive: boolean, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  if (userId) headers['X-User-ID'] = userId;
  return apiRequestWithHeaders<StockCardResponseDto>(`${API_URL}/${stockId}/status?isActive=${isActive}`, {
    method: 'PATCH',
  }, headers);
};
