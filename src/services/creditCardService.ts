import axiosInstance from '../config/axiosConfig';
import { CreditCardRequestDto, CreditCardResponseDto } from '../types/creditCard';

const API_URL = '/v1/credit-cards'; // Backend endpoint

export const CreditCardService = {
  // Belirli bir şirket ve şubeye ait tüm kredi kartlarını getirir.
  getAllCreditCardsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<CreditCardResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CreditCardResponseDto[]>(`${API_URL}/company/${companyId}/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching credit cards:', error);
      throw error;
    }
  },

  // Belirli bir kredi kartını ID'sine göre getirir.
  getCreditCardById: async (creditCardId: string): Promise<CreditCardResponseDto> => {
    try {
      const response = await axiosInstance.get<CreditCardResponseDto>(`${API_URL}/${creditCardId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching credit card with ID ${creditCardId}:`, error);
      throw error;
    }
  },

  // Yeni bir kredi kartı oluşturur.
  createCreditCard: async (creditCard: CreditCardRequestDto): Promise<CreditCardResponseDto> => {
    try {
      const response = await axiosInstance.post<CreditCardResponseDto>(API_URL, creditCard);
      return response.data;
    } catch (error) {
      console.error('Error creating credit card:', error);
      throw error;
    }
  },

  // Mevcut bir kredi kartını günceller.
  updateCreditCard: async (creditCardId: string, creditCard: CreditCardRequestDto): Promise<CreditCardResponseDto> => {
    try {
      const response = await axiosInstance.put<CreditCardResponseDto>(`${API_URL}/${creditCardId}`, creditCard);
      return response.data;
    } catch (error) {
      console.error(`Error updating credit card with ID ${creditCardId}:`, error);
      throw error;
    }
  },

  // Belirli bir kredi kartını siler.
  deleteCreditCard: async (creditCardId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${creditCardId}`);
    } catch (error) {
      console.error(`Error deleting credit card with ID ${creditCardId}:`, error);
      throw error;
    }
  }
};





















































