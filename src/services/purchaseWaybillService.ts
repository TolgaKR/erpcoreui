import axiosInstance from '../config/axiosConfig';
import {
  PurchaseWaybillRequestDto,
  PurchaseWaybillResponseDto,
} from '../types/purchaseWaybill';

const API_URL = '/v1/purchase-waybills';

export const PurchaseWaybillService = {
  // Create
  createWaybill: async (data: PurchaseWaybillRequestDto): Promise<PurchaseWaybillResponseDto> => {
    const response = await axiosInstance.post<PurchaseWaybillResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updateWaybill: async (id: string, data: PurchaseWaybillRequestDto): Promise<PurchaseWaybillResponseDto> => {
    const response = await axiosInstance.put<PurchaseWaybillResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deleteWaybill: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getWaybillById: async (id: string): Promise<PurchaseWaybillResponseDto> => {
    const response = await axiosInstance.get<PurchaseWaybillResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getWaybillsByCompanyId: async (companyId: string): Promise<PurchaseWaybillResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseWaybillResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getWaybillsByAccountId: async (accountId: string): Promise<PurchaseWaybillResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseWaybillResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Date Range
  getWaybillsByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<PurchaseWaybillResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseWaybillResponseDto[]>(
      `${API_URL}/date-range`,
      {
        params: { companyId, startDate, endDate },
      }
    );
    return response.data;
  },
};





























