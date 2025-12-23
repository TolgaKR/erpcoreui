import { apiRequestWithHeaders } from './api';
import { CompanyCardRequestDto, CompanyCardResponseDto } from '../types/company.ts';

const API_URL = '/v1/company-cards';

// Yeni bir şirket kartı oluşturur. (POST /api/company-cards)
export const createCompanyCard = (request: CompanyCardRequestDto) => {
  return apiRequestWithHeaders<CompanyCardResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm şirket kartlarını listeler. (GET /api/company-cards)
export const getAllCompanyCards = () => {
  return apiRequestWithHeaders<CompanyCardResponseDto[]>(API_URL);
};

// ID'ye göre bir şirket kartını getirir. (GET /api/company-cards/{id})
export const getCompanyCardById = (id: string) => {
  return apiRequestWithHeaders<CompanyCardResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir şirket kartını getirir. (GET /api/company-cards/by-code/{companyCode})
export const getCompanyCardByCode = (companyCode: string) => {
  return apiRequestWithHeaders<CompanyCardResponseDto>(`${API_URL}/by-code/${companyCode}`);
};

// Vergi numarasına göre bir şirket kartını getirir. (GET /api/company-cards/by-tax-number/{taxNumber})
export const getCompanyByTaxNumber = (taxNumber: string) => {
  return apiRequestWithHeaders<CompanyCardResponseDto>(`${API_URL}/by-tax-number/${taxNumber}`);
};

// Üst şirkete göre alt şirketleri listeler. (GET /api/company-cards/by-parent/{parentId})
export const getCompaniesByParentId = (parentId: string) => {
  return apiRequestWithHeaders<CompanyCardResponseDto[]>(`${API_URL}/by-parent/${parentId}`);
};

// Mevcut bir şirket kartını günceller. (PUT /api/company-cards/{id})
export const updateCompanyCard = (id: string, request: CompanyCardRequestDto) => {
  return apiRequestWithHeaders<CompanyCardResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir şirket kartının aktiflik durumunu günceller. (PATCH /api/company-cards/{id}/status)
export const updateCompanyCardStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<CompanyCardResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir şirket kartını siler. (DELETE /api/company-cards/{id})
export const deleteCompanyCard = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






