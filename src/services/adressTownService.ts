import axiosInstance from '../config/axiosConfig';
import { AdressTownResponseDto } from '../types/adressTown';

export const AdressTownService = {
  getAllAdressTownsByCity: async (adressCityId: string): Promise<AdressTownResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressTownResponseDto[]>(`/api/towns/by-city/${adressCityId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching towns for city ${adressCityId}:`, error);
      throw error;
    }
  },
};






