import { apiRequestWithHeaders } from './api';
import { StockPriceListRequestDto, StockPriceListResponseDto } from '../types/stockPriceList.ts';

/**
 * API taban URL'si stok fiyat listeleri için.
 */
const API_URL = '/v1/stock/price-lists';

/**
 * Yeni bir fiyat listesi oluşturur.
 * POST /api/v1/stock-price-lists
 * @param request Fiyat listesi oluşturma isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Oluşturulan fiyat listesinin yanıt verileri.
 */
export const createStockPriceList = (request: StockPriceListRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockPriceListResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * ID'ye göre bir fiyat listesini getirir.
 * GET /api/v1/stock-price-lists/{id}
 * @param id Fiyat listesi ID'si.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Fiyat listesinin yanıt verileri.
 */
export const getStockPriceListById = (id: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockPriceListResponseDto>(`${API_URL}/${id}`, {}, headers);
};

/**
 * Koda göre bir fiyat listesini getirir.
 * GET /api/v1/stock-price-lists/code/{code}
 * @param code Fiyat listesi kodu.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Fiyat listesinin yanıt verileri.
 */
export const getStockPriceListByCode = (code: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockPriceListResponseDto>(`${API_URL}/code/${code}`, {}, headers);
};

/**
 * Şirkete ait fiyat listelerini + global fiyat listelerini getirir.
 * GET /api/stock/price-lists/by-company/{companyId}
 * @param companyId Şirket ID'si.
 * @returns Şirkete ait + global fiyat listelerinin yanıt verileri dizisi.
 */
export const getAllStockPriceLists = (companyId: string) => {
  const headers: Record<string, string> = {};
  return apiRequestWithHeaders<StockPriceListResponseDto[]>(`${API_URL}/by-company/${companyId}`, {}, headers);
};

/**
 * Şirkete göre fiyat listelerini listeler.
 * GET /api/v1/stock-price-lists/by-company/{companyId}
 * @param companyId Şirket ID'si.
 * @returns Şirkete ait fiyat listelerinin yanıt verileri dizisi.
 */
export const getStockPriceListsByCompanyId = (companyId: string) => {
  const headers: Record<string, string> = { 'X-Company-ID': companyId };
  return apiRequestWithHeaders<StockPriceListResponseDto[]>(`${API_URL}/by-company/${companyId}`, {}, headers);
};

/**
 * Şubeye göre fiyat listelerini listeler.
 * GET /api/v1/stock-price-lists/by-branch/{branchId}
 * @param branchId Şube ID'si.
 * @returns Şubeye ait fiyat listelerinin yanıt verileri dizisi.
 */
export const getStockPriceListsByBranchId = (branchId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockPriceListResponseDto[]>(`${API_URL}/by-branch/${branchId}`, {}, headers);
};

/**
 * Alt menüye göre fiyat listelerini listeler.
 * GET /api/v1/stock-price-lists/by-submenu/{subMenuId}
 * @param subMenuId Alt menü ID'si.
 * @returns Alt menüye ait fiyat listelerinin yanıt verileri dizisi.
 */
export const getStockPriceListsBySubMenuId = (subMenuId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockPriceListResponseDto[]>(`${API_URL}/by-submenu/${subMenuId}`, {}, headers);
};

/**
 * Mevcut bir fiyat listesini günceller.
 * PUT /api/v1/stock-price-lists/{id}
 * @param id Güncellenecek fiyat listesi ID'si.
 * @param request Fiyat listesi güncelleme isteği verileri.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @param userId Kullanıcı ID'si (isteğe bağlı başlık).
 * @returns Güncellenen fiyat listesinin yanıt verileri.
 */
export const updateStockPriceList = (id: string, request: StockPriceListRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockPriceListResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * Bir fiyat listesinin aktiflik durumunu günceller.
 * PUT /api/v1/stock-price-lists/{id}/status
 * @param id Güncellenecek fiyat listesi ID'si.
 * @param isActive Aktiflik durumu.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Güncellenen fiyat listesinin yanıt verileri.
 */
export const updateStockPriceListStatus = (id: string, isActive: boolean, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockPriceListResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PUT',
  }, headers);
};

/**
 * Bir fiyat listesini siler.
 * DELETE /api/v1/stock-price-lists/{id}
 * @param id Silinecek fiyat listesi ID'si.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @param userId Kullanıcı ID'si (isteğe bağlı başlık).
 */
export const deleteStockPriceList = (id: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  }, headers);
};






