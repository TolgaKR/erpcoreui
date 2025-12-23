import { apiRequestWithHeaders } from './api';
import { BarcodeCardRequestDto, BarcodeCardResponseDto } from '../types/barcode.ts';

const API_URL = '/v1/barcode-cards';

// Yeni bir barkod kartı oluşturur. (POST /api/barcode-cards)
export const createBarcodeCard = (request: BarcodeCardRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<BarcodeCardResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Tüm barkod kartlarını listeler. (GET /api/barcode-cards)
export const getAllBarcodeCards = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<BarcodeCardResponseDto[]>(API_URL, {}, headers);
};

// ID'ye göre bir barkod kartını getirir. (GET /api/barcode-cards/{id})
export const getBarcodeCardById = (id: string) => {
  return apiRequestWithHeaders<BarcodeCardResponseDto>(`${API_URL}/${id}`);
};

// Değere göre barkod getirir. (GET /api/barcode-cards/by-value/{barcodeValue})
export const getBarcodeCardByValue = (barcodeValue: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['X-Company-ID'] = companyId;
  return apiRequestWithHeaders<BarcodeCardResponseDto>(`${API_URL}/by-value/${barcodeValue}`, {}, headers);
};

// Bir stok kartına ait tüm barkodları getirir. (GET /api/barcode-cards/by-stock-card/{stockCardId})
export const getBarcodeCardsByStockCardId = (stockCardId: string) => {
  return apiRequestWithHeaders<BarcodeCardResponseDto[]>(`${API_URL}/by-stock-card/${stockCardId}`);
};

// Mevcut bir barkod kartını günceller. (PUT /api/barcode-cards/{id})
export const updateBarcodeCard = (id: string, request: BarcodeCardRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<BarcodeCardResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Bir barkod kartının aktiflik durumunu günceller. (PUT /api/barcode-cards/{id}/status/{isActive})
export const updateBarcodeCardStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<BarcodeCardResponseDto>(`${API_URL}/${id}/status/${isActive}`, {
    method: 'PUT',
  });
};

// Bir barkod kartını siler. (DELETE /api/barcode-cards/{id})
export const deleteBarcodeCard = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};