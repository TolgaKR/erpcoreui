import axiosInstance from '../config/axiosConfig';
import {
  PurchaseOrderRequestDto,
  PurchaseOrderResponseDto,
} from '../types/purchaseOrder';

const API_URL = '/v1/purchase-orders';

export const PurchaseOrderService = {
  // Create
  createPurchaseOrder: async (data: PurchaseOrderRequestDto): Promise<PurchaseOrderResponseDto> => {
    const response = await axiosInstance.post<PurchaseOrderResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updatePurchaseOrder: async (id: string, data: PurchaseOrderRequestDto): Promise<PurchaseOrderResponseDto> => {
    const response = await axiosInstance.put<PurchaseOrderResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deletePurchaseOrder: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getPurchaseOrderById: async (id: string): Promise<PurchaseOrderResponseDto> => {
    const response = await axiosInstance.get<PurchaseOrderResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getPurchaseOrdersByCompany: async (companyId: string): Promise<PurchaseOrderResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOrderResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getPurchaseOrdersByAccount: async (accountId: string): Promise<PurchaseOrderResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOrderResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Personnel
  getPurchaseOrdersByPersonnel: async (personnelId: string): Promise<PurchaseOrderResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOrderResponseDto[]>(`${API_URL}/personnel/${personnelId}`);
    return response.data;
  },

  // Get by Status
  getPurchaseOrdersByStatus: async (status: string, companyId: string): Promise<PurchaseOrderResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOrderResponseDto[]>(`${API_URL}/status/${status}/company/${companyId}`);
    return response.data;
  },

  // Get by Date Range
  getPurchaseOrdersByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<PurchaseOrderResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOrderResponseDto[]>(
      `${API_URL}/company/${companyId}/date-range`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },
};

