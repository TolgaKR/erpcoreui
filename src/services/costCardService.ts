import axiosInstance from '../config/axiosConfig';
import { CostCardRequestDto, CostCardResponseDto } from '../types/cost';

const API_URL = '/v1/cost-cards';

export const CostCardService = {
  // Belirli bir şirket ve şubeye ait tüm maliyet kartlarını getirir.
  getAllCostCardsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<CostCardResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}/branch/${branchId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as CostCardResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: CostCardResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: CostCardResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching cost cards:', error);
      return [];
    }
  },

  // Belirli bir maliyet kartını ID'sine göre getirir.
  getCostCardById: async (costId: string): Promise<CostCardResponseDto> => {
    try {
      const response = await axiosInstance.get<CostCardResponseDto>(`${API_URL}/${costId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching cost card with ID ${costId}:`, error);
      throw error;
    }
  },

  // Yeni bir maliyet kartı oluşturur.
  createCostCard: async (costCard: CostCardRequestDto): Promise<CostCardResponseDto> => {
    try {
      const response = await axiosInstance.post<CostCardResponseDto>(`${API_URL}`, costCard);
      return response.data;
    } catch (error) {
      console.error('Error creating cost card:', error);
      throw error;
    }
  },

  // Mevcut bir maliyet kartını günceller.
  updateCostCard: async (costId: string, costCard: CostCardRequestDto): Promise<CostCardResponseDto> => {
    try {
      const response = await axiosInstance.put<CostCardResponseDto>(`${API_URL}/${costId}`, costCard);
      return response.data;
    } catch (error) {
      console.error(`Error updating cost card with ID ${costId}:`, error);
      throw error;
    }
  },

  // Belirli bir maliyet kartını siler.
  deleteCostCard: async (costId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${costId}`);
    } catch (error) {
      console.error(`Error deleting cost card with ID ${costId}:`, error);
      throw error;
    }
  },
};


