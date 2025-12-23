import type { UserRequestDto, UserResponseDto } from '../types/user';
import { apiRequest } from './api';
import { MainMenuResponseDto } from '../types/menu'; // Yeni eklendi

const API_URL = '/v1/users';

// Tüm kullanıcıları listeler. (GET /api/users)
export const getAllUsers = () => {
  return apiRequest<UserResponseDto[]>(API_URL);
};

// Login olmuş kullanıcının profilini getirir. (GET /api/v1/users/me)
export const getMe = () => {
  return apiRequest<UserResponseDto>(`${API_URL}/me`);
};

// Backend'den tüm ana menüleri ve alt menülerini yetki kodlarıyla birlikte getirir.
// (GET /api/users/menus)
export const getAllMenusWithPermissionCodes = () => {
  return apiRequest<MainMenuResponseDto[]>(`${API_URL}/menus`);
};

// ID'ye göre bir kullanıcıyı getirir. (GET /api/users/{id})
export const getUserById = (id: string) => {
  return apiRequest<UserResponseDto>(`${API_URL}/${id}`);
};

// Kullanıcı adı ile bir kullanıcıyı getirir. (GET /api/users/username/{username})
export const getUserByUsername = (username: string) => {
  return apiRequest<UserResponseDto>(`${API_URL}/username/${username}`);
};

// Yeni bir kullanıcı oluşturur. (POST /api/users)
export const createUser = (request: UserRequestDto) => {
  return apiRequest<UserResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Mevcut bir kullanıcıyı günceller. (PUT /api/users/{id})
export const updateUser = (id: string, request: UserRequestDto) => {
  return apiRequest<UserResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir kullanıcının aktiflik durumunu günceller. (PATCH /api/users/{id}/status?isActive=...)
export const updateUserStatus = (id: string, isActive: boolean) => {
  const queryParams = new URLSearchParams({ isActive: isActive.toString() });
  return apiRequest<UserResponseDto>(`${API_URL}/${id}/status?${queryParams}`, {
    method: 'PATCH',
  });
};

// Bir kullanıcının şifresini günceller. (PATCH /api/users/{id}/password)
export const updateUserPassword = (id: string, passwordData: { [key: string]: string }) => {
  return apiRequest<UserResponseDto>(`${API_URL}/${id}/password`, {
    method: 'PATCH',
    body: JSON.stringify(passwordData),
  });
};

// Bir kullanıcının yetkili olduğu alt menüleri günceller. (PUT /api/users/{userId}/authorized-submenus)
export const updateUserAuthorizedSubMenus = (userId: string, subMenuCodes: string[]) => {
  return apiRequest<UserResponseDto>(`${API_URL}/${userId}/authorized-submenus`, {
    method: 'PUT',
    body: JSON.stringify(subMenuCodes),
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

// Bir kullanıcıyı siler. (DELETE /api/users/{id})
export const deleteUser = (id: string) => {
  return apiRequest(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};