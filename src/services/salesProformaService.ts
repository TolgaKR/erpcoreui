import axiosInstance from '../config/axiosConfig';
import {
  SalesProformaRequestDto,
  SalesProformaResponseDto,
} from '../types/salesProforma';

const API_URL = '/v1/sales-proformas';

export const SalesProformaService = {
  // Create
  createSalesProforma: async (data: SalesProformaRequestDto): Promise<SalesProformaResponseDto> => {
    const response = await axiosInstance.post<SalesProformaResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updateSalesProforma: async (id: string, data: SalesProformaRequestDto): Promise<SalesProformaResponseDto> => {
    const response = await axiosInstance.put<SalesProformaResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deleteSalesProforma: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getSalesProformaById: async (id: string): Promise<SalesProformaResponseDto> => {
    const response = await axiosInstance.get<SalesProformaResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getSalesProformasByCompany: async (companyId: string): Promise<SalesProformaResponseDto[]> => {
    const response = await axiosInstance.get<SalesProformaResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getSalesProformasByAccount: async (accountId: string): Promise<SalesProformaResponseDto[]> => {
    const response = await axiosInstance.get<SalesProformaResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Personnel
  getSalesProformasByPersonnel: async (personnelId: string): Promise<SalesProformaResponseDto[]> => {
    const response = await axiosInstance.get<SalesProformaResponseDto[]>(`${API_URL}/personnel/${personnelId}`);
    return response.data;
  },

  // Get by Status
  getSalesProformasByStatus: async (status: string, companyId: string): Promise<SalesProformaResponseDto[]> => {
    const response = await axiosInstance.get<SalesProformaResponseDto[]>(`${API_URL}/status/${status}/company/${companyId}`);
    return response.data;
  },

  // Get by Date Range
  getSalesProformasByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<SalesProformaResponseDto[]> => {
    const response = await axiosInstance.get<SalesProformaResponseDto[]>(
      `${API_URL}/company/${companyId}/date-range`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },
};



































