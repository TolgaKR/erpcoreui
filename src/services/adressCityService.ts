import axiosInstance from '../config/axiosConfig';
import { AdressCityResponseDto } from '../types/adressCity';

export const AdressCityService = {
  // Tüm şehirleri getirir
  getAllCities: async (): Promise<AdressCityResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressCityResponseDto[]>('/v1/cities');
      console.log('First city object:', response.data[0]); // Debug - İlk şehir objesini göster
      return response.data;
    } catch (error) {
      console.error('Error fetching cities:', error);
      throw error;
    }
  },

  // Ülkeye göre şehirleri getirir (frontend filtreleme)
  getAllAdressCitiesByCountry: async (countryId: string): Promise<AdressCityResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressCityResponseDto[]>('/v1/cities');
      
      // Frontend'de countryId'ye göre filtreleme
      const filtered = response.data.filter(city => city.countryId === countryId);
      
      console.log(`Filtered cities for country ${countryId}:`, filtered.length);
      return filtered;
    } catch (error) {
      console.error(`Error fetching cities for country ${countryId}:`, error);
      throw error;
    }
  },
};






