import { User, AuthRegisterRequestDto as UserRequestDto } from '../types/auth'; // UserRequestDto ekledim
import { apiRequest } from './api';

const API_URL = '/api/users'; // API_URL'i güncelledim

// Tüm kullanıcıları listeler. (GET /api/users)
export const getAllUsers = () => {
  return apiRequest<User[]>(API_URL);
};

// ID'ye göre bir kullanıcıyı getirir. (GET /api/users/{id})
export const getUserById = (id: string) => {
  return apiRequest<User>(`${API_URL}/${id}`);
};

// Kullanıcı adı ile bir kullanıcıyı getirir. (GET /api/users/username/{username})
export const getUserByUsername = (username: string) => {
  return apiRequest<User>(`${API_URL}/username/${username}`);
};

// Yeni bir kullanıcı oluşturur. (POST /api/users)
export const createUser = (request: UserRequestDto) => {
  return apiRequest<User>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Mevcut bir kullanıcıyı günceller. (PUT /api/users/{id})
export const updateUser = (id: string, request: UserRequestDto) => {
  return apiRequest<User>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir kullanıcının aktiflik durumunu günceller. (PATCH /api/users/{id}/status?isActive=...)
export const updateUserStatus = (id: string, isActive: boolean) => {
  const queryParams = new URLSearchParams({ isActive: isActive.toString() });
  return apiRequest<User>(`${API_URL}/${id}/status?${queryParams}`, {
    method: 'PATCH',
  });
};

// Bir kullanıcının şifresini günceller. (PATCH /api/users/{id}/password)
export const updateUserPassword = (id: string, passwordData: { [key: string]: string }) => {
  return apiRequest<User>(`${API_URL}/${id}/password`, {
    method: 'PATCH',
    body: JSON.stringify(passwordData),
  });
};

// Bir kullanıcıyı siler. (DELETE /api/users/{id})
export const deleteUser = (id: string) => {
  return apiRequest(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};