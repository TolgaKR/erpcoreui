import axiosInstance from '../config/axiosConfig';
import {
  PurchaseOfferRequestDto,
  PurchaseOfferResponseDto,
} from '../types/purchaseOffer';

const API_URL = '/v1/purchase-offers';

export const PurchaseOfferService = {
  // Create
  createOffer: async (data: PurchaseOfferRequestDto): Promise<PurchaseOfferResponseDto> => {
    const response = await axiosInstance.post<PurchaseOfferResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updateOffer: async (id: string, data: PurchaseOfferRequestDto): Promise<PurchaseOfferResponseDto> => {
    const response = await axiosInstance.put<PurchaseOfferResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deleteOffer: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getOfferById: async (id: string): Promise<PurchaseOfferResponseDto> => {
    const response = await axiosInstance.get<PurchaseOfferResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getOffersByCompanyId: async (companyId: string): Promise<PurchaseOfferResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOfferResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getOffersByAccountId: async (accountId: string): Promise<PurchaseOfferResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOfferResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Status
  getOffersByStatus: async (status: string, companyId: string): Promise<PurchaseOfferResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOfferResponseDto[]>(`${API_URL}/status/${status}/company/${companyId}`);
    return response.data;
  },

  // Get by Date Range
  getOffersByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<PurchaseOfferResponseDto[]> => {
    const response = await axiosInstance.get<PurchaseOfferResponseDto[]>(
      `${API_URL}/company/${companyId}/date-range`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },
};







