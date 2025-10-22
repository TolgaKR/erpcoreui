import axiosInstance from '../config/axiosConfig';
import { AdressCityResponseDto } from '../types/adressCity';

export const AdressCityService = {
  // Tüm şehirleri getirir
  getAllCities: async (): Promise<AdressCityResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressCityResponseDto[]>('/api/cities');
      console.log('First city object:', response.data[0]); // Debug - İlk şehir objesini göster
      return response.data;
    } catch (error) {
      console.error('Error fetching cities:', error);
      throw error;
    }
  },

  // Ülkeye göre şehirleri getirir (frontend filtreleme)
  getAllAdressCitiesByCountry: async (adressCountryId: string): Promise<AdressCityResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressCityResponseDto[]>('/api/cities');
      console.log('First city from backend:', response.data[0]); // Debug - Bir şehir objesini göster
      console.log('Filtering by countryId:', adressCountryId); // Debug
      
      // Frontend'de countryId'ye göre filtreleme
      const allCities = response.data;
      
      // Backend'deki field ismini bulalım
      const firstCity: any = allCities[0];
      if (firstCity) {
        console.log('City object keys:', Object.keys(firstCity)); // Tüm field isimlerini göster
      }
      
      const filtered = allCities.filter((city: any) => {
        console.log(`City ${city.cityName} - countryId: ${city.countryId}`); // Debug
        return city.countryId === adressCountryId;
      });
      
      console.log('Filtered cities:', filtered); // Debug
      return filtered;
    } catch (error) {
      console.error(`Error fetching cities for country ${adressCountryId}:`, error);
      throw error;
    }
  },
};






