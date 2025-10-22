import { apiRequestWithHeaders } from './api';
import { StockSubMainGroupRequestDto, StockSubMainGroupResponseDto } from '../types/stockSubMainGroup.ts';

/**
 * API taban URL'si stok alt ana grupları için.
 */
const API_URL = '/v1/stock-sub-main-groups';

/**
 * Yeni bir alt ana grup kaydı oluşturur.
 * POST /api/v1/stock-sub-main-groups
 * @param request Alt ana grup oluşturma isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Oluşturulan alt ana grubun yanıt verileri.
 */
export const createStockSubMainGroup = (request: StockSubMainGroupRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * ID'ye göre bir alt ana grubu getirir.
 * GET /api/v1/stock-sub-main-groups/{subMainGroupId}
 * @param subMainGroupId Alt ana grup ID'si.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Alt ana grubun yanıt verileri.
 */
export const getStockSubMainGroupById = (subMainGroupId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto>(`${API_URL}/${subMainGroupId}`, {}, headers);
};

/**
 * Koda göre bir alt ana grubu getirir.
 * GET /api/v1/stock-sub-main-groups/by-code/{code}
 * @param code Alt ana grup kodu.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Alt ana grubun yanıt verileri.
 */
export const getStockSubMainGroupByCode = (code: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto>(`${API_URL}/by-code/${code}`, {}, headers);
};

/**
 * Tüm alt ana grupları listeler.
 * GET /api/v1/stock-sub-main-groups
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Tüm alt ana gruplarının yanıt verileri dizisi.
 */
export const getAllStockSubMainGroups = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto[]>(API_URL, {}, headers);
};

/**
 * Şirkete göre alt ana gruplarını listeler.
 * GET /api/v1/stock-sub-main-groups/by-company/{companyId}
 * @param companyId Şirket ID'si.
 * @returns Şirkete ait alt ana gruplarının yanıt verileri dizisi.
 */
export const getStockSubMainGroupsByCompanyId = (companyId: string) => {
  const headers: Record<string, string> = { 'companyId': companyId };
  return apiRequestWithHeaders<StockSubMainGroupResponseDto[]>(`${API_URL}/by-company/${companyId}`, {}, headers);
};

/**
 * Şubeye göre alt ana gruplarını listeler.
 * GET /api/v1/stock-sub-main-groups/by-branch/{branchId}
 * @param branchId Şube ID'si.
 * @returns Şubeye ait alt ana gruplarının yanıt verileri dizisi.
 */
export const getStockSubMainGroupsByBranchId = (branchId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto[]>(`${API_URL}/by-branch/${branchId}`, {}, headers);
};

/**
 * Alt menüye göre alt ana gruplarını listeler.
 * GET /api/v1/stock-sub-main-groups/by-submenu/{subMenuId}
 * @param subMenuId Alt menü ID'si.
 * @returns Alt menüye ait alt ana gruplarının yanıt verileri dizisi.
 */
export const getStockSubMainGroupsBySubMenuId = (subMenuId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto[]>(`${API_URL}/by-submenu/${subMenuId}`, {}, headers);
};

/**
 * Ana gruba göre alt ana gruplarını listeler.
 * GET /api/v1/stock-sub-main-groups (filtrasyon frontend'de yapılır)
 * @param mainGroupId Ana grup ID'si.
 * @param companyId Şirket ID'si (isteğe bağlı başlık).
 * @returns Filtrelenmiş alt ana gruplarının yanıt verileri dizisi.
 */
export const getStockSubMainGroupsByMainGroupId = async (mainGroupId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  const result = await apiRequestWithHeaders<StockSubMainGroupResponseDto[]>(API_URL, {}, headers);
  
  if (result.ok) {
    // Frontend'de ana grup ID'sine göre filtrele
    const filteredData = result.data.filter(item => item.stockMainGroupId === mainGroupId);
    return { ...result, data: filteredData };
  }
  
  return result;
};

/**
 * Mevcut bir alt ana grup kaydını günceller.
 * PUT /api/v1/stock-sub-main-groups/{subMainGroupId}
 * @param subMainGroupId Güncellenecek alt ana grubun ID'si.
 * @param request Alt ana grup güncelleme isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Güncellenen alt ana grubun yanıt verileri.
 */
export const updateStockSubMainGroup = (subMainGroupId: string, request: StockSubMainGroupRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto>(`${API_URL}/${subMainGroupId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * Bir alt ana grubun aktiflik durumunu günceller.
 * PUT /api/v1/stock-sub-main-groups/{subMainGroupId}/status
 * @param subMainGroupId Güncellenecek alt ana grubun ID'si.
 * @param isActive Aktiflik durumu.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Güncellenen alt ana grubun yanıt verileri.
 */
export const updateStockSubMainGroupStatus = (subMainGroupId: string, isActive: boolean, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<StockSubMainGroupResponseDto>(`${API_URL}/${subMainGroupId}/status?isActive=${isActive}`, {
    method: 'PUT',
  }, headers);
};

/**
 * Bir alt ana grup kaydını siler.
 * DELETE /api/v1/stock-sub-main-groups/{subMainGroupId}
 * @param subMainGroupId Silinecek alt ana grubun ID'si.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 */
export const deleteStockSubMainGroup = (subMainGroupId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${subMainGroupId}`, {
    method: 'DELETE',
  }, headers);
};






