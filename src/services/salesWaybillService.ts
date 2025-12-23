import axiosInstance from '../config/axiosConfig';
import {
  SalesWaybillRequestDto,
  SalesWaybillResponseDto,
} from '../types/salesWaybill';

const API_URL = '/v1/sales-waybills';

export const SalesWaybillService = {
  // Create
  createWaybill: async (data: SalesWaybillRequestDto): Promise<SalesWaybillResponseDto> => {
    const response = await axiosInstance.post<SalesWaybillResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updateWaybill: async (id: string, data: SalesWaybillRequestDto): Promise<SalesWaybillResponseDto> => {
    const response = await axiosInstance.put<SalesWaybillResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deleteWaybill: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getWaybillById: async (id: string): Promise<SalesWaybillResponseDto> => {
    const response = await axiosInstance.get<SalesWaybillResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getWaybillsByCompanyId: async (companyId: string): Promise<SalesWaybillResponseDto[]> => {
    const response = await axiosInstance.get<SalesWaybillResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getWaybillsByAccountId: async (accountId: string): Promise<SalesWaybillResponseDto[]> => {
    const response = await axiosInstance.get<SalesWaybillResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Date Range
  getWaybillsByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<SalesWaybillResponseDto[]> => {
    const response = await axiosInstance.get<SalesWaybillResponseDto[]>(
      `${API_URL}/date-range`,
      {
        params: { companyId, startDate, endDate },
      }
    );
    return response.data;
  },
};





























