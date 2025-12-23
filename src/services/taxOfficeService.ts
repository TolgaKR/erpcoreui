import axiosInstance from '../config/axiosConfig';
import { TaxOfficeRequestDto, TaxOfficeResponseDto } from '../types/taxOffice';

export const TaxOfficeService = {
  createTaxOffice: async (request: TaxOfficeRequestDto): Promise<TaxOfficeResponseDto> => {
    const response = await axiosInstance.post<TaxOfficeResponseDto>('/v1/taxoffices', request);
    return response.data;
  },

  updateTaxOffice: async (
    id: string,
    request: TaxOfficeRequestDto
  ): Promise<TaxOfficeResponseDto> => {
    const response = await axiosInstance.put<TaxOfficeResponseDto>(`/v1/taxoffices/${id}`, request);
    return response.data;
  },

  deleteTaxOffice: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/v1/taxoffices/${id}`);
  },

  getTaxOfficeById: async (id: string): Promise<TaxOfficeResponseDto> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto>(`/v1/taxoffices/${id}`);
    return response.data;
  },

  getAllTaxOfficesByCompanyId: async (companyId: string): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/company/${companyId}`);
    return response.data;
  },

  getActiveTaxOfficesByCompanyId: async (companyId: string): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/company/${companyId}/active`);
    return response.data;
  },

  getTaxOfficesByBranchId: async (branchId: string): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/branch/${branchId}`);
    return response.data;
  },

  getActiveTaxOfficesByBranchId: async (branchId: string): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/branch/${branchId}/active`);
    return response.data;
  },

  getTaxOfficesByCompanyIdAndBranchId: async (
    companyId: string,
    branchId: string
  ): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/company/${companyId}/branch/${branchId}`);
    return response.data;
  },

  getActiveTaxOfficesByCompanyIdAndBranchId: async (
    companyId: string,
    branchId: string
  ): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/company/${companyId}/branch/${branchId}/active`);
    return response.data;
  },

  searchTaxOfficesByName: async (
    taxOfficeName: string,
    companyId: string
  ): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/search/by-name`, {
      headers: { companyId },
      params: { taxOfficeName },
    });
    return response.data;
  },

  searchTaxOfficesByCode: async (
    taxOfficeCode: string,
    companyId: string
  ): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/search/by-code`, {
      headers: { companyId },
      params: { taxOfficeCode },
    });
    return response.data;
  },

  searchTaxOfficesByCodeCode: async (
    taxOfficeCodeCode: string,
    companyId: string
  ): Promise<TaxOfficeResponseDto[]> => {
    const response = await axiosInstance.get<TaxOfficeResponseDto[]>(`/v1/taxoffices/search/by-code-code`, {
      headers: { companyId },
      params: { taxOfficeCodeCode },
    });
    return response.data;
  },

  existsByTaxOfficeCode: async (
    taxOfficeCode: string,
    companyId: string
  ): Promise<boolean> => {
    const response = await axiosInstance.get<boolean>(`/v1/taxoffices/exists/by-code`, {
      headers: { companyId },
      params: { taxOfficeCode },
    });
    return response.data;
  },

  countActiveByCompanyId: async (companyId: string): Promise<number> => {
    const response = await axiosInstance.get<number>(`/v1/taxoffices/company/${companyId}/count/active`);
    return response.data;
  },
};
