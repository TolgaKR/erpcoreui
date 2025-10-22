import axiosInstance from '../config/axiosConfig';
import { CostMainGroupRequestDto, CostMainGroupResponseDto } from '../types/costMainGroup';

const API_URL = '/api/cost-main-groups';

export const CostMainGroupService = {
  // Belirli bir şirkete ait tüm maliyet ana grup kartlarını getirir.
  getAllCostMainGroupsByCompany: async (companyId: string): Promise<CostMainGroupResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as CostMainGroupResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: CostMainGroupResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: CostMainGroupResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching cost main groups:', error);
      return [];
    }
  },

  // Belirli bir maliyet ana grup kartını ID'sine göre getirir.
  getCostMainGroupById: async (mainGroupId: string): Promise<CostMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.get<CostMainGroupResponseDto>(`${API_URL}/${mainGroupId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching cost main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },

  // Yeni bir maliyet ana grup kartı oluşturur.
  createCostMainGroup: async (costMainGroup: CostMainGroupRequestDto): Promise<CostMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.post<CostMainGroupResponseDto>(API_URL, costMainGroup);
      return response.data;
    } catch (error) {
      console.error('Error creating cost main group:', error);
      throw error;
    }
  },

  // Mevcut bir maliyet ana grup kartını günceller.
  updateCostMainGroup: async (mainGroupId: string, costMainGroup: CostMainGroupRequestDto): Promise<CostMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.put<CostMainGroupResponseDto>(`${API_URL}/${mainGroupId}`, costMainGroup);
      return response.data;
    } catch (error) {
      console.error(`Error updating cost main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },

  // Belirli bir maliyet ana grup kartını siler.
  deleteCostMainGroup: async (mainGroupId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${mainGroupId}`);
    } catch (error) {
      console.error(`Error deleting cost main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },
};


