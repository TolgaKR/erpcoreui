import { apiRequestWithHeaders } from './api';
import { UserDepartmentRequestDto, UserDepartmentResponseDto } from '../types/userDepartment.ts';

const API_URL = '/v1/user-departments';

// Yeni bir departman oluşturur. (POST /api/user-departments)
export const createDepartment = (request: UserDepartmentRequestDto) => {
  return apiRequestWithHeaders<UserDepartmentResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm departmanları listeler. (GET /api/user-departments)
export const getAllDepartments = () => {
  return apiRequestWithHeaders<UserDepartmentResponseDto[]>(API_URL);
};

// ID'ye göre bir departmanı getirir. (GET /api/user-departments/{id})
export const getDepartmentById = (id: string) => {
  return apiRequestWithHeaders<UserDepartmentResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir departmanı getirir. (GET /api/user-departments/code/{code})
export const getDepartmentByCode = (code: string) => {
  return apiRequestWithHeaders<UserDepartmentResponseDto>(`${API_URL}/code/${code}`);
};

// Mevcut bir departmanı günceller. (PUT /api/user-departments/{id})
export const updateDepartment = (id: string, request: UserDepartmentRequestDto) => {
  return apiRequestWithHeaders<UserDepartmentResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir departmanın aktiflik durumunu günceller. (PATCH /api/user-departments/{id}/status)
export const updateDepartmentStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<UserDepartmentResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir departmanı siler. (DELETE /api/user-departments/{id})
export const deleteDepartment = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






