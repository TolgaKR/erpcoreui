import { apiRequestWithHeaders } from './api';
import { CountryRequestDto, CountryResponseDto } from '../types/country.ts';

const API_URL = '/v1/countries';

// Yeni bir ülke oluşturur. (POST /api/countries)
export const createCountry = (request: CountryRequestDto) => {
  return apiRequestWithHeaders<CountryResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm ülkeleri listeler. (GET /api/countries)
export const getAllCountries = () => {
  return apiRequestWithHeaders<CountryResponseDto[]>(API_URL);
};

// ID'ye göre bir ülkeyi getirir. (GET /api/countries/{id})
export const getCountryById = (id: string) => {
  return apiRequestWithHeaders<CountryResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir ülkeyi getirir. (GET /api/countries/code/{code})
export const getCountryByCode = (code: string) => {
  return apiRequestWithHeaders<CountryResponseDto>(`${API_URL}/code/${code}`);
};

// Kısaltmaya göre bir ülkeyi getirir. (GET /api/countries/abbreviation/{abbreviation})
export const getCountryByAbbreviation = (abbreviation: string) => {
  return apiRequestWithHeaders<CountryResponseDto>(`${API_URL}/abbreviation/${abbreviation}`);
};

// Mevcut bir ülkeyi günceller. (PUT /api/countries/{id})
export const updateCountry = (id: string, request: CountryRequestDto) => {
  return apiRequestWithHeaders<CountryResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir ülkenin aktiflik durumunu günceller. (PATCH /api/countries/{id}/status)
export const updateCountryStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<CountryResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir ülkeyi siler. (DELETE /api/countries/{id})
export const deleteCountry = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






