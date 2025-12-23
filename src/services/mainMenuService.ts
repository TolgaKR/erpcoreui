import { apiRequestWithHeaders } from './api';
import { MainMenuRequestDto, MainMenuResponseDto } from '../types/mainmenu.ts';

const API_URL = '/v1/main-menus';

// Yeni bir ana menü oluşturur. (POST /api/main-menus)
export const createMainMenu = (request: MainMenuRequestDto) => {
  return apiRequestWithHeaders<MainMenuResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm ana menüleri listeler. (GET /api/main-menus)
export const getAllMainMenus = () => {
  return apiRequestWithHeaders<MainMenuResponseDto[]>(API_URL);
};

// ID'ye göre bir ana menüyü getirir. (GET /api/main-menus/{id})
export const getMainMenuById = (id: string) => {
  return apiRequestWithHeaders<MainMenuResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir ana menüyü getirir. (GET /api/main-menus/code/{code})
export const getMainMenuByCode = (code: string) => {
  return apiRequestWithHeaders<MainMenuResponseDto>(`${API_URL}/code/${code}`);
};

// Belirli bir şirkete ait tüm ana menüleri listeler. (GET /api/main-menus/by-company/{companyId})
export const getMainMenusByCompanyId = (companyId: string) => {
  return apiRequestWithHeaders<MainMenuResponseDto[]>(`${API_URL}/by-company/${companyId}`);
};

// Belirli bir şubeye ait tüm ana menüleri listeler. (GET /api/main-menus/by-branch/{branchId})
export const getMainMenusByBranchId = (branchId: string) => {
  return apiRequestWithHeaders<MainMenuResponseDto[]>(`${API_URL}/by-branch/${branchId}`);
};

// Mevcut bir ana menüyü günceller. (PUT /api/main-menus/{id})
export const updateMainMenu = (id: string, request: MainMenuRequestDto) => {
  return apiRequestWithHeaders<MainMenuResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir ana menünün aktiflik durumunu günceller. (PATCH /api/main-menus/{id}/status)
export const updateMainMenuStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<MainMenuResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir ana menüyü siler. (DELETE /api/main-menus/{id})
export const deleteMainMenu = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






