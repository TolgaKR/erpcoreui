import { apiRequestWithHeaders } from './api';
import { StockMainGroupRequestDto, StockMainGroupResponseDto } from '../types/stockMainGroup.ts';

/**
 * API taban URL'si stok ana grupları için.
 */
const API_URL = '/v1/stock-main-groups';

/**
 * Yeni bir ana grup kaydı oluşturur.
 * POST /api/v1/stock-main-groups
 * @param request Ana grup oluşturma isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Oluşturulan ana grubun yanıt verileri.
 */
export const createStockMainGroup = (request: StockMainGroupRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<StockMainGroupResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * ID'ye göre bir ana grubu getirir.
 * GET /api/v1/stock-main-groups/{mainGroupId}
 * @param mainGroupId Ana grup ID'si.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Ana grubun yanıt verileri.
 */
export const getStockMainGroupById = (mainGroupId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  return apiRequestWithHeaders<StockMainGroupResponseDto>(`${API_URL}/${mainGroupId}`, {}, headers);
};

/**
 * Koda göre bir ana grubu getirir.
 * GET /api/v1/stock-main-groups/by-code/{code}
 * @param code Ana grup kodu.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Ana grubun yanıt verileri.
 */
export const getStockMainGroupByCode = (code: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockMainGroupResponseDto>(`${API_URL}/by-code/${code}`, {}, headers);
};

/**
 * Tüm ana grupları listeler.
 * GET /api/v1/stock-main-groups
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Tüm ana gruplarının yanıt verileri dizisi.
 */
export const getAllStockMainGroups = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  return apiRequestWithHeaders<StockMainGroupResponseDto[]>(API_URL, {}, headers);
};

/**
 * Şirkete göre ana gruplarını listeler.
 * GET /api/v1/stock-main-groups/by-company/{companyId}
 * @param companyId Şirket ID'si.
 * @returns Şirkete ait ana gruplarının yanıt verileri dizisi.
 */
export const getStockMainGroupsByCompanyId = (companyId: string) => {
  const headers: Record<string, string> = { 'companyId': companyId };
  return apiRequestWithHeaders<StockMainGroupResponseDto[]>(`${API_URL}/by-company/${companyId}`, {}, headers);
};

/**
 * Şubeye göre ana gruplarını listeler.
 * GET /api/v1/stock-main-groups/by-branch/{branchId}
 * @param branchId Şube ID'si.
 * @returns Şubeye ait ana gruplarının yanıt verileri dizisi.
 */
export const getStockMainGroupsByBranchId = (branchId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockMainGroupResponseDto[]>(`${API_URL}/by-branch/${branchId}`, {}, headers);
};

/**
 * Alt menüye göre ana gruplarını listeler.
 * GET /api/v1/stock-main-groups/by-submenu/{subMenuId}
 * @param subMenuId Alt menü ID'si.
 * @returns Alt menüye ait ana gruplarının yanıt verileri dizisi.
 */
export const getStockMainGroupsBySubMenuId = (subMenuId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockMainGroupResponseDto[]>(`${API_URL}/by-submenu/${subMenuId}`, {}, headers);
};

/**
 * Mevcut bir ana grup kaydını günceller.
 * PUT /api/v1/stock-main-groups/{mainGroupId}
 * @param mainGroupId Güncellenecek ana grubun ID'si.
 * @param request Ana grup güncelleme isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Güncellenen ana grubun yanıt verileri.
 */
export const updateStockMainGroup = (mainGroupId: string, request: StockMainGroupRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<StockMainGroupResponseDto>(`${API_URL}/${mainGroupId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * Bir ana grubun aktiflik durumunu günceller.
 * PUT /api/v1/stock-main-groups/{mainGroupId}/status
 * @param mainGroupId Güncellenecek ana grubun ID'si.
 * @param isActive Aktiflik durumu.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Güncellenen ana grubun yanıt verileri.
 */
export const updateStockMainGroupStatus = (mainGroupId: string, isActive: boolean, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockMainGroupResponseDto>(`${API_URL}/${mainGroupId}/status?isActive=${isActive}`, {
    method: 'PUT',
  }, headers);
};

/**
 * Bir ana grup kaydını siler.
 * DELETE /api/v1/stock-main-groups/{mainGroupId}
 * @param mainGroupId Silinecek ana grubun ID'si.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 */
export const deleteStockMainGroup = (mainGroupId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders(`${API_URL}/${mainGroupId}`, {
    method: 'DELETE',
  }, headers);
};






