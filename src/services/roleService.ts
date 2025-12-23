import { apiRequest } from './api';
import { RoleRequestDto, RoleResponseDto } from '../types/role.ts';

const API_URL = '/v1/roles';

// Yeni bir rol oluşturur. (POST /api/roles)
export const createRole = (request: RoleRequestDto) => {
  return apiRequest<RoleResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// ID'ye göre bir rolü getirir. (GET /api/roles/{id})
export const getRoleById = (id: string) => {
  return apiRequest<RoleResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir rolü getirir. (GET /api/roles/code/{code})
export const getRoleByCode = (code: string) => {
  return apiRequest<RoleResponseDto>(`${API_URL}/code/${code}`);
};

// Tüm rolleri listeler. (GET /api/roles)
export const getAllRoles = () => {
  return apiRequest<RoleResponseDto[]>(API_URL);
};

// Mevcut bir rolü günceller. (PUT /api/roles/{id})
export const updateRole = (id: string, request: RoleRequestDto) => {
  return apiRequest<RoleResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir rolün aktiflik durumunu günceller. (PATCH /api/roles/{id}/status?isActive=true)
export const updateRoleStatus = (id: string, isActive: boolean) => {
  return apiRequest<RoleResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir rolü siler. (DELETE /api/roles/{id})
export const deleteRole = (id: string) => {
  return apiRequest(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






