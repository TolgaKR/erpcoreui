import { apiRequestWithHeaders } from './api';
import { UnitRequestDto, UnitResponseDto } from '../types/unit.ts';

/**
 * API taban URL'si birimler için.
 */
const API_URL = '/v1/units';

/**
 * Yeni bir birim kaydı oluşturur.
 * POST /api/v1/units
 * @param request Birim oluşturma isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Oluşturulan birimin yanıt verileri.
 */
export const createUnit = (request: UnitRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<UnitResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * ID'ye göre bir birimi getirir.
 * GET /api/v1/units/{unitId}
 * @param unitId Birim ID'si.
 * @param companyId Şirket ID'si (başlık).
 * @returns Birimin yanıt verileri.
 */
export const getUnitById = (unitId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  return apiRequestWithHeaders<UnitResponseDto>(`${API_URL}/${unitId}`, {}, headers);
};

/**
 * Tüm birimleri listeler.
 * GET /api/v1/units
 * @param companyId Şirket ID'si (başlık).
 * @returns Tüm birimlerin yanıt verileri dizisi.
 */
export const getAllUnits = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  console.log('📏 Birimler çekiliyor...', { 
    url: API_URL, 
    companyId,
    headers 
  });

  return apiRequestWithHeaders<UnitResponseDto[]>(API_URL, {}, headers);
};

/**
 * Mevcut bir birim kaydını günceller.
 * PUT /api/v1/units/{unitId}
 * @param unitId Güncellenecek birimin ID'si.
 * @param request Birim güncelleme isteği verileri.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 * @returns Güncellenen birimin yanıt verileri.
 */
export const updateUnit = (unitId: string, request: UnitRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<UnitResponseDto>(`${API_URL}/${unitId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

/**
 * Bir birim kaydını siler.
 * DELETE /api/v1/units/{unitId}
 * @param unitId Silinecek birimin ID'si.
 * @param companyId Şirket ID'si (başlık).
 * @param userId Kullanıcı ID'si (başlık).
 */
export const deleteUnit = (unitId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders(`${API_URL}/${unitId}`, {
    method: 'DELETE',
  }, headers);
};

// UnitService objesi olarak da export et
export const UnitService = {
  createUnit,
  getUnitById,
  getAllUnits,
  getAllUnitsByCompany: getAllUnits, // Alias
  updateUnit,
  deleteUnit,
};






