import axiosInstance from '../config/axiosConfig';
import { CashRequestDto, CashResponseDto } from '../types/cash';

export const CashService = {
  // Belirli bir şirkete ait TÜM kasa kartlarını getirir.
  getAllCashCardsByCompany: async (companyId: string): Promise<CashResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CashResponseDto[]>(`/v1/cashes/company/${companyId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching cash cards by company:', error);
      throw error;
    }
  },

  // Belirli bir şirket ve şubeye ait tüm kasa kartlarını getirir.
  getAllCashCardsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<CashResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CashResponseDto[]>(`/v1/cashes/company/${companyId}/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching cash cards:', error);
      throw error;
    }
  },

  // Belirli bir kasa kartını ID'sine göre getirir.
  getCashCardById: async (cashId: string): Promise<CashResponseDto> => {
    try {
      const response = await axiosInstance.get<CashResponseDto>(`/v1/cashes/${cashId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash card with ID ${cashId}:`, error);
      throw error;
    }
  },

  // Yeni bir kasa kartı oluşturur.
  createCashCard: async (cashCard: CashRequestDto): Promise<CashResponseDto> => {
    try {
      const response = await axiosInstance.post<CashResponseDto>('/v1/cashes', cashCard);
      return response.data;
    } catch (error) {
      console.error('Error creating cash card:', error);
      throw error;
    }
  },

  // Mevcut bir kasa kartını günceller.
  updateCashCard: async (cashId: string, cashCard: CashRequestDto): Promise<CashResponseDto> => {
    try {
      const response = await axiosInstance.put<CashResponseDto>(`/v1/cashes/${cashId}`, cashCard);
      return response.data;
    } catch (error) {
      console.error(`Error updating cash card with ID ${cashId}:`, error);
      throw error;
    }
  },

  // Belirli bir kasa kartını siler.
  deleteCashCard: async (cashId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/cashes/${cashId}`);
    } catch (error) {
      console.error(`Error deleting cash card with ID ${cashId}:`, error);
      throw error;
    }
  },
};






