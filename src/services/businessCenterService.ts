import axiosInstance from '../config/axiosConfig';
import { BusinessCenterRequestDto, BusinessCenterResponseDto } from '../types/businessCenter';

const API_URL = '/api/business-centers';

export const BusinessCenterService = {
  // Belirli bir şirkete ait tüm iş merkezi kartlarını getirir.
  getAllBusinessCentersByCompany: async (companyId: string): Promise<BusinessCenterResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as BusinessCenterResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: BusinessCenterResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: BusinessCenterResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching business centers:', error);
      return [];
    }
  },

  // Belirli bir iş merkezi kartını ID'sine göre getirir.
  getBusinessCenterById: async (businessCenterId: string): Promise<BusinessCenterResponseDto> => {
    try {
      const response = await axiosInstance.get<BusinessCenterResponseDto>(`${API_URL}/${businessCenterId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching business center with ID ${businessCenterId}:`, error);
      throw error;
    }
  },

  // Yeni bir iş merkezi kartı oluşturur.
  createBusinessCenter: async (businessCenter: BusinessCenterRequestDto): Promise<BusinessCenterResponseDto> => {
    try {
      const response = await axiosInstance.post<BusinessCenterResponseDto>(API_URL, businessCenter);
      return response.data;
    } catch (error) {
      console.error('Error creating business center:', error);
      throw error;
    }
  },

  // Mevcut bir iş merkezi kartını günceller.
  updateBusinessCenter: async (businessCenterId: string, businessCenter: BusinessCenterRequestDto): Promise<BusinessCenterResponseDto> => {
    try {
      const response = await axiosInstance.put<BusinessCenterResponseDto>(`${API_URL}/${businessCenterId}`, businessCenter);
      return response.data;
    } catch (error) {
      console.error(`Error updating business center with ID ${businessCenterId}:`, error);
      throw error;
    }
  },

  // Belirli bir iş merkezi kartını siler.
  deleteBusinessCenter: async (businessCenterId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${businessCenterId}`);
    } catch (error) {
      console.error(`Error deleting business center with ID ${businessCenterId}:`, error);
      throw error;
    }
  },
};



