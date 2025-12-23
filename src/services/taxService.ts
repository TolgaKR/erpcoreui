import axiosInstance from '../config/axiosConfig';
import { TaxResponseDto, TaxRequestDto } from '../types/tax';
import { apiRequestWithHeaders } from './api';

// Named exports for backward compatibility
export const getAllTaxes = (companyId: string) => {
  const headers: Record<string, string> = {};
  // Backend'in beklediği header name: "companyId" (büyük-küçük harf duyarlı değil)
  if (companyId) headers['companyId'] = companyId;
  
  // NOT: api.ts'de zaten /api prefix'i var, bu yüzden sadece /taxes yazıyoruz
  return apiRequestWithHeaders<TaxResponseDto[]>('/v1/taxes', {}, headers);
};

export const createTax = (request: TaxRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  // Backend'in beklediği header'lar
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<TaxResponseDto>('/v1/taxes', {
    method: 'POST',
    body: JSON.stringify(request),
  }, headers);
};

export const updateTax = (taxId: string, request: TaxRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  // Backend'in beklediği header'lar
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<TaxResponseDto>(`/v1/taxes/${taxId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

export const deleteTax = (taxId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  // Backend'in beklediği header'lar
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;
  return apiRequestWithHeaders<void>(`/v1/taxes/${taxId}`, {
    method: 'DELETE',
  }, headers);
};

export const TaxService = {
  getAllTaxesByCompany: async (companyId: string): Promise<TaxResponseDto[]> => {
    try {
      // Backend'in beklediği header: "companyId" (X-Company-ID değil!)
      const response = await axiosInstance.get<TaxResponseDto[]>('/v1/taxes', {
        headers: {
          'companyId': companyId  // Backend bu header'ı bekliyor
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching taxes:', error);
      throw error;
    }
  },

  getTaxById: async (taxId: string): Promise<TaxResponseDto> => {
    try {
      const response = await axiosInstance.get<TaxResponseDto>(`/v1/taxes/${taxId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching tax with ID ${taxId}:`, error);
      throw error;
    }
  },
};
