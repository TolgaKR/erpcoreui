import axiosInstance from '../config/axiosConfig';
import { PosRequestDto, PosResponseDto } from '../types/pos';

const API_URL = '/v1/pos'; // Backend endpoint

export const PosCardService = {
  // Belirli bir şirket ve şubeye ait tüm POS kartlarını getirir.
  getAllPosCardsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<PosResponseDto[]> => {
    try {
      const response = await axiosInstance.get<PosResponseDto[]>(`${API_URL}/company/${companyId}/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching POS cards:', error);
      throw error;
    }
  },

  // Belirli bir POS kartını ID'sine göre getirir.
  getPosCardById: async (posId: string): Promise<PosResponseDto> => {
    try {
      const response = await axiosInstance.get<PosResponseDto>(`${API_URL}/${posId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching POS card with ID ${posId}:`, error);
      throw error;
    }
  },

  // Yeni bir POS kartı oluşturur.
  createPosCard: async (posCard: PosRequestDto): Promise<PosResponseDto> => {
    try {
      const response = await axiosInstance.post<PosResponseDto>(API_URL, posCard);
      return response.data;
    } catch (error) {
      console.error('Error creating POS card:', error);
      throw error;
    }
  },

  // Mevcut bir POS kartını günceller.
  updatePosCard: async (posId: string, posCard: PosRequestDto): Promise<PosResponseDto> => {
    try {
      const response = await axiosInstance.put<PosResponseDto>(`${API_URL}/${posId}`, posCard);
      return response.data;
    } catch (error) {
      console.error(`Error updating POS card with ID ${posId}:`, error);
      throw error;
    }
  },

  // Belirli bir POS kartını siler.
  deletePosCard: async (posId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${posId}`);
    } catch (error) {
      console.error(`Error deleting POS card with ID ${posId}:`, error);
      throw error;
    }
  }
};





















































