import axiosInstance from '../config/axiosConfig';
import { BankCityResponseDto } from '../types/bankCity';

export const BankCityService = {
  // Tüm şehirleri getirir.
  getAllBankCitiesByCompanyAndBranch: async (companyId: string, branchId: string): Promise<BankCityResponseDto[]> => {
    try {
      // Backend /api/cities endpoint'i tüm şehirleri getiriyor
      const response = await axiosInstance.get<BankCityResponseDto[]>('/api/cities');
      return response.data;
    } catch (error) {
      console.error('Error fetching cities:', error);
      throw error;
    }
  },
};






