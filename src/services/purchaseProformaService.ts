import axiosInstance from '../config/axiosConfig';
import {
  PurchaseProformaRequestDto,
  PurchaseProformaResponseDto,
} from '../types/purchaseProforma';

const API_URL = '/v1/purchase-proformas';

export const PurchaseProformaService = {
  // Create
  createPurchaseProforma: async (data: PurchaseProformaRequestDto): Promise<PurchaseProformaResponseDto> => {
    const response = await axiosInstance.post<PurchaseProformaResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updatePurchaseProforma: async (id: string, data: PurchaseProformaRequestDto): Promise<PurchaseProformaResponseDto> => {
    const response = await axiosInstance.put<PurchaseProformaResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deletePurchaseProforma: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getPurchaseProformaById: async (id: string): Promise<PurchaseProformaResponseDto> => {
    const response = await axiosInstance.get<PurchaseProformaResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getPurchaseProformasByCompany: async (companyId: string): Promise<PurchaseProformaResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseProformaResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getPurchaseProformasByAccount: async (accountId: string): Promise<PurchaseProformaResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseProformaResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Personnel
  getPurchaseProformasByPersonnel: async (personnelId: string): Promise<PurchaseProformaResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseProformaResponseDto[]>(`${API_URL}/personnel/${personnelId}`);
    return response.data;
  },

  // Get by Status
  getPurchaseProformasByStatus: async (status: string, companyId: string): Promise<PurchaseProformaResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseProformaResponseDto[]>(`${API_URL}/status/${status}/company/${companyId}`);
    return response.data;
  },

  // Get by Date Range
  getPurchaseProformasByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<PurchaseProformaResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseProformaResponseDto[]>(
      `${API_URL}/company/${companyId}/date-range`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },
};



































