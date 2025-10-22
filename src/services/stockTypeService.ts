import { apiRequestWithHeaders } from './api';
import { StockTypeRequestDto, StockTypeResponseDto } from '../types/stockType.ts';

/**
 * API taban URL'si stok tipleri için.
 */
const API_URL = '/v1/stock-types';

/**
 * Yeni bir stok tipi kaydı oluşturur.
 * POST /api/v1/stock-types
 * @param request Stok tipi oluşturma isteği verileri.
 * @returns Oluşturulan stok tipinin yanıt verileri.
 */
export const createStockType = (
  request: StockTypeRequestDto,
  companyId?: string,
  userId?: string
) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<StockTypeResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * Tüm stok tiplerini listeler.
 * GET /api/v1/stock-types
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Tüm stok tiplerinin yanıt verileri dizisi.
 */
export const getAllStockTypes = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  return apiRequestWithHeaders<StockTypeResponseDto[]>(API_URL, {}, headers);
};

/**
 * Mevcut bir stok tipi kaydını günceller.
 * PUT /api/v1/stock-types/{stockTypeId}
 * @param stockTypeId Güncellenecek stok tipinin ID'si.
 * @param request Stok tipi güncelleme isteği verileri.
 * @returns Güncellenen stok tipinin yanıt verileri.
 */
export const updateStockType = (
  stockTypeId: string,
  request: StockTypeRequestDto,
  companyId?: string,
  userId?: string
) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<StockTypeResponseDto>(`${API_URL}/${stockTypeId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * Bir stok tipi kaydını siler.
 * DELETE /api/v1/stock-types/{stockTypeId}
 * @param stockTypeId Silinecek stok tipinin ID'si.
 */
export const deleteStockType = (
  stockTypeId: string,
  companyId?: string,
  userId?: string
) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders(`${API_URL}/${stockTypeId}`, {
    method: 'DELETE',
  }, headers);
};






