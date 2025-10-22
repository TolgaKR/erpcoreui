import { apiRequestWithHeaders } from './api';
import { BarcodeTypeRequestDto, BarcodeTypeResponseDto } from '../types/barcodetype';

const API_URL = '/v1/barcodetypes';

// Yeni bir barkod tipi kaydı oluşturur. (POST /api/v1/barcodetypes)
export const createBarcodeType = (request: BarcodeTypeRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<BarcodeTypeResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// ID'ye göre bir barkod tipini getirir. (GET /api/v1/barcodetypes/{barcodeTypeId})
export const getBarcodeTypeById = (barcodeTypeId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<BarcodeTypeResponseDto>(`${API_URL}/${barcodeTypeId}`, {}, headers);
};

// Tüm barkod tiplerini listeler. (GET /api/v1/barcodetypes)
export const getAllBarcodeTypes = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  return apiRequestWithHeaders<BarcodeTypeResponseDto[]>(API_URL, {}, headers);
};

// Mevcut bir barkod tipi kaydını günceller. (PUT /api/v1/barcodetypes/{barcodeTypeId})
export const updateBarcodeType = (barcodeTypeId: string, request: BarcodeTypeRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<BarcodeTypeResponseDto>(`${API_URL}/${barcodeTypeId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Bir barkod tipi kaydının aktiflik durumunu günceller. (PUT /api/v1/barcodetypes/{barcodeTypeId}/status?isActive=...)
export const updateBarcodeTypeStatus = (barcodeTypeId: string, isActive: boolean, companyId?: string, userId?: string) => {
  const queryParams = new URLSearchParams({ isActive: isActive.toString() });
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<BarcodeTypeResponseDto>(`${API_URL}/${barcodeTypeId}/status?${queryParams}`, {
    method: 'PUT',
  }, headers);
};

// Bir barkod tipi kaydını siler. (DELETE /api/v1/barcodetypes/{barcodeTypeId})
export const deleteBarcodeType = (barcodeTypeId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${barcodeTypeId}`, {
    method: 'DELETE',
  }, headers);
};




