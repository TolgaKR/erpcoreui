import axiosInstance from '../config/axiosConfig';
import {
  SalesOrderRequestDto,
  SalesOrderResponseDto,
} from '../types/salesOrder';

const API_URL = '/v1/sales-orders';

export const SalesOrderService = {
  // Create
  createSalesOrder: async (data: SalesOrderRequestDto): Promise<SalesOrderResponseDto> => {
    const response = await axiosInstance.post<SalesOrderResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updateSalesOrder: async (id: string, data: SalesOrderRequestDto): Promise<SalesOrderResponseDto> => {
    const response = await axiosInstance.put<SalesOrderResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deleteSalesOrder: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getSalesOrderById: async (id: string): Promise<SalesOrderResponseDto> => {
    const response = await axiosInstance.get<SalesOrderResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getSalesOrdersByCompany: async (companyId: string): Promise<SalesOrderResponseDto[]> => {
    const response = await axiosInstance.get<SalesOrderResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getSalesOrdersByAccount: async (accountId: string): Promise<SalesOrderResponseDto[]> => {
    const response = await axiosInstance.get<SalesOrderResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Personnel
  getSalesOrdersByPersonnel: async (personnelId: string): Promise<SalesOrderResponseDto[]> => {
    const response = await axiosInstance.get<SalesOrderResponseDto[]>(`${API_URL}/personnel/${personnelId}`);
    return response.data;
  },

  // Get by Status
  getSalesOrdersByStatus: async (status: string, companyId: string): Promise<SalesOrderResponseDto[]> => {
    const response = await axiosInstance.get<SalesOrderResponseDto[]>(`${API_URL}/status/${status}/company/${companyId}`);
    return response.data;
  },

  // Get by Date Range
  getSalesOrdersByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<SalesOrderResponseDto[]> => {
    const response = await axiosInstance.get<SalesOrderResponseDto[]>(
      `${API_URL}/company/${companyId}/date-range`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },
};

