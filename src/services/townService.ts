import { apiRequestWithHeaders } from './api';
import { TownRequestDto, TownResponseDto } from '../types/town.ts';

const API_URL = '/v1/towns';

// Yeni bir ilçe oluşturur. (POST /api/towns)
export const createTown = (request: TownRequestDto) => {
  return apiRequestWithHeaders<TownResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm ilçeleri listeler. (GET /api/towns)
export const getAllTowns = () => {
  return apiRequestWithHeaders<TownResponseDto[]>(API_URL);
};

// ID'ye göre bir ilçeyi getirir. (GET /api/towns/{id})
export const getTownById = (id: string) => {
  return apiRequestWithHeaders<TownResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir ilçeyi getirir. (GET /api/towns/code/{code})
export const getTownByCode = (code: string) => {
  return apiRequestWithHeaders<TownResponseDto>(`${API_URL}/code/${code}`);
};

// Şehre göre ilçeleri listeler. (GET /api/towns/by-city/{cityId})
export const getTownsByCityId = (cityId: string) => {
  return apiRequestWithHeaders<TownResponseDto[]>(`${API_URL}/by-city/${cityId}`);
};

// Mevcut bir ilçeyi günceller. (PUT /api/towns/{id})
export const updateTown = (id: string, request: TownRequestDto) => {
  return apiRequestWithHeaders<TownResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir ilçenin aktiflik durumunu günceller. (PATCH /api/towns/{id}/status)
export const updateTownStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<TownResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir ilçeyi siler. (DELETE /api/towns/{id})
export const deleteTown = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






