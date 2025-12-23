import axiosInstance from '../config/axiosConfig';
import { CurrencyResponseDto } from '../types/currency';

export const CurrencyService = {
  // Tüm para birimlerini getir (companyId'ye bağlı değil)
  getAllCurrencies: async (): Promise<CurrencyResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CurrencyResponseDto[]>('/v1/currencies');
      return response.data;
    } catch (error) {
      console.error('Error fetching currencies:', error);
      throw error;
    }
  },

  getCurrencyById: async (currencyId: string): Promise<CurrencyResponseDto> => {
    try {
      const response = await axiosInstance.get<CurrencyResponseDto>(`/v1/currencies/${currencyId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching currency with ID ${currencyId}:`, error);
      throw error;
    }
  },
};


