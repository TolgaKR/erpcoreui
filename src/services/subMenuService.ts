import { apiRequestWithHeaders } from './api';
import { SubMenuRequestDto, SubMenuResponseDto } from '../types/subMenu.ts';

const API_URL = '/v1/sub-menus';

// Yeni bir alt menü oluşturur. (POST /api/sub-menus)
export const createSubMenu = (request: SubMenuRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<SubMenuResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

// Tüm alt menüleri listeler. (GET /api/sub-menus)
export const getAllSubMenus = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<SubMenuResponseDto[]>(API_URL, {}, headers);
};

// ID'ye göre bir alt menüyü getirir. (GET /api/sub-menus/{id})
export const getSubMenuById = (id: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<SubMenuResponseDto>(`${API_URL}/${id}`, {}, headers);
};

// Koda göre bir alt menüyü getirir. (GET /api/sub-menus/code/{code})
export const getSubMenuByCode = (code: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<SubMenuResponseDto>(`${API_URL}/code/${code}`, {}, headers);
};

// Belirli bir ana alt menüye ait alt menüleri listeler. (GET /api/sub-menus/by-parent/{parentSubMenuId})
export const getSubMenusByParentId = (parentSubMenuId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<SubMenuResponseDto[]>(`${API_URL}/by-parent/${parentSubMenuId}`, {}, headers);
};

// Belirli bir ana menüye ait tüm alt menüleri listeler. (GET /api/sub-menus/by-main-menu/{mainMenuId})
export const getSubMenusByMainMenuId = (mainMenuId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<SubMenuResponseDto[]>(`${API_URL}/by-main-menu/${mainMenuId}`, {}, headers);
};

// Belirli bir şirkete ait tüm alt menüleri listeler. (GET /api/sub-menus/by-company/{companyId})
export const getSubMenusByCompanyId = (companyId: string) => {
  const headers: Record<string, string> = { 'companyId': companyId };
  return apiRequestWithHeaders<SubMenuResponseDto[]>(`${API_URL}/by-company/${companyId}`, {}, headers);
};

// Belirli bir şubeye ait tüm alt menüleri listeler. (GET /api/sub-menus/by-branch/{branchId})
export const getSubMenusByBranchId = (branchId: string, companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  return apiRequestWithHeaders<SubMenuResponseDto[]>(`${API_URL}/by-branch/${branchId}`, {}, headers);
};

// Mevcut bir alt menüyü günceller. (PUT /api/sub-menus/{id})
export const updateSubMenu = (id: string, request: SubMenuRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<SubMenuResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Bir alt menünün aktiflik durumunu günceller. (PATCH /api/sub-menus/{id}/status)
export const updateSubMenuStatus = (id: string, isActive: boolean, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<SubMenuResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  }, headers);
};

// Bir alt menüyü siler. (DELETE /api/sub-menus/{id})
export const deleteSubMenu = (id: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  }, headers);
};






