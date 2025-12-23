import axiosInstance from '../config/axiosConfig';
import { AdressCountryResponseDto } from '../types/adressCountry';

export const AdressCountryService = {
  getAllAdressCountries: async (): Promise<AdressCountryResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AdressCountryResponseDto[]>('/v1/countries');
      return response.data;
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw error;
    }
  },
};






