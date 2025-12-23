import axiosInstance from '../config/axiosConfig';
import { ServiceMainGroupRequestDto, ServiceMainGroupResponseDto } from '../types/serviceMainGroup';

const API_URL = '/v1/service-main-groups';

export const ServiceMainGroupService = {
  getAllServiceMainGroupsByCompany: async (companyId: string): Promise<ServiceMainGroupResponseDto[]> => {
    try {
      // Backend: GET /api/v1/service-main-groups (companyId header ile)
      const response = await axiosInstance.get(API_URL, {
        headers: { companyId },
      });
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as ServiceMainGroupResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: ServiceMainGroupResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: ServiceMainGroupResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching service main groups:', error);
      return [];
    }
  },

  getServiceMainGroupById: async (mainGroupId: string): Promise<ServiceMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.get<ServiceMainGroupResponseDto>(`${API_URL}/${mainGroupId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching service main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },

  createServiceMainGroup: async (serviceMainGroup: ServiceMainGroupRequestDto): Promise<ServiceMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.post<ServiceMainGroupResponseDto>(API_URL, serviceMainGroup);
      return response.data;
    } catch (error) {
      console.error('Error creating service main group:', error);
      throw error;
    }
  },

  updateServiceMainGroup: async (mainGroupId: string, serviceMainGroup: ServiceMainGroupRequestDto): Promise<ServiceMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.put<ServiceMainGroupResponseDto>(`${API_URL}/${mainGroupId}`, serviceMainGroup);
      return response.data;
    } catch (error) {
      console.error(`Error updating service main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },

  deleteServiceMainGroup: async (mainGroupId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${mainGroupId}`);
    } catch (error) {
      console.error(`Error deleting service main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },
};