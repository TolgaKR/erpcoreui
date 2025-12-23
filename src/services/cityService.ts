import { apiRequestWithHeaders } from './api';
import { CityRequestDto, CityResponseDto } from '../types/city.ts';

const API_URL = '/v1/cities';

// Yeni bir şehir oluşturur. (POST /api/cities)
export const createCity = (request: CityRequestDto) => {
  return apiRequestWithHeaders<CityResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm şehirleri listeler. (GET /api/cities)
export const getAllCities = () => {
  return apiRequestWithHeaders<CityResponseDto[]>(API_URL);
};

// ID'ye göre bir şehri getirir. (GET /api/cities/{id})
export const getCityById = (id: string) => {
  return apiRequestWithHeaders<CityResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir şehri getirir. (GET /api/cities/code/{code})
export const getCityByCode = (code: string) => {
  return apiRequestWithHeaders<CityResponseDto>(`${API_URL}/code/${code}`);
};

// Plakaya göre bir şehri getirir. (GET /api/cities/plate/{plate})
export const getCityByPlate = (plate: string) => {
  return apiRequestWithHeaders<CityResponseDto>(`${API_URL}/plate/${plate}`);
};

// Mevcut bir şehri günceller. (PUT /api/cities/{id})
export const updateCity = (id: string, request: CityRequestDto) => {
  return apiRequestWithHeaders<CityResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir şehrin aktiflik durumunu günceller. (PATCH /api/cities/{id}/status)
export const updateCityStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<CityResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir şehri siler. (DELETE /api/cities/{id})
export const deleteCity = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






