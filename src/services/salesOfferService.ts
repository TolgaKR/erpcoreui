import axiosInstance from '../config/axiosConfig';
import {
  SalesOfferRequestDto,
  SalesOfferResponseDto,
} from '../types/salesOffer';

const API_URL = '/v1/sales-offers';

export const SalesOfferService = {
  // Create
  createOffer: async (data: SalesOfferRequestDto): Promise<SalesOfferResponseDto> => {
    const response = await axiosInstance.post<SalesOfferResponseDto>(API_URL, data);
    return response.data;
  },

  // Update
  updateOffer: async (id: string, data: SalesOfferRequestDto): Promise<SalesOfferResponseDto> => {
    const response = await axiosInstance.put<SalesOfferResponseDto>(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Delete
  deleteOffer: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${API_URL}/${id}`);
  },

  // Get by ID
  getOfferById: async (id: string): Promise<SalesOfferResponseDto> => {
    const response = await axiosInstance.get<SalesOfferResponseDto>(`${API_URL}/${id}`);
    return response.data;
  },

  // Get by Company
  getOffersByCompanyId: async (companyId: string): Promise<SalesOfferResponseDto[]> => {
    const response = await axiosInstance.get<SalesOfferResponseDto[]>(`${API_URL}/company/${companyId}`);
    return response.data;
  },

  // Get by Account
  getOffersByAccountId: async (accountId: string): Promise<SalesOfferResponseDto[]> => {
    const response = await axiosInstance.get<SalesOfferResponseDto[]>(`${API_URL}/account/${accountId}`);
    return response.data;
  },

  // Get by Status
  getOffersByStatus: async (status: string, companyId: string): Promise<SalesOfferResponseDto[]> => {
    const response = await axiosInstance.get<SalesOfferResponseDto[]>(`${API_URL}/status/${status}/company/${companyId}`);
    return response.data;
  },

  // Get by Date Range
  getOffersByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<SalesOfferResponseDto[]> => {
    const response = await axiosInstance.get<SalesOfferResponseDto[]>(
      `${API_URL}/company/${companyId}/date-range`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },
};






