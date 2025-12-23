import axiosInstance from '../config/axiosConfig';
import { AdressTownResponseDto } from '../types/adressTown';

export const AdressTownService = {
  getAllAdressTownsByCity: async (cityId: string): Promise<AdressTownResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressTownResponseDto[]>(`/v1/towns/by-city/${cityId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching towns for city ${cityId}:`, error);
      throw error;
    }
  },
};






