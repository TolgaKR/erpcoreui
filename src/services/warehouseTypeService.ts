import axiosInstance from '../config/axiosConfig';
import { WarehouseTypeRequestDto, WarehouseTypeResponseDto } from '../types/warehouseType';

const API_URL = '/v1/warehouse-types';

export const WarehouseTypeService = {
  getAllWarehouseTypesByCompany: async (companyId: string): Promise<WarehouseTypeResponseDto[]> => {
    try {
      console.log('🔵 Warehouse Type Service (Company Only) - API çağrısı yapılıyor:', {
        endpoint: `${API_URL}/company/${companyId}`,
        companyId
      });
      
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}`);
      
      console.log('✅ Warehouse Type Service (Company Only) - Response alındı:', {
        status: response.status,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        data: response.data
      });
      
      const data: unknown = response.data;
      
      if (Array.isArray(data)) {
        console.log('📦 Direct array:', data.length, 'items');
        return data as WarehouseTypeResponseDto[];
      }
      
      if (Array.isArray((data as { content?: unknown[] })?.content)) {
        console.log('📦 Content array:', (data as { content: WarehouseTypeResponseDto[] }).content.length, 'items');
        return (data as { content: WarehouseTypeResponseDto[] }).content;
      }
      
      if (Array.isArray((data as { data?: unknown[] })?.data)) {
        console.log('📦 Data array:', (data as { data: WarehouseTypeResponseDto[] }).data.length, 'items');
        return (data as { data: WarehouseTypeResponseDto[] }).data;
      }
      
      console.warn('⚠️ Response formatı tanınmadı:', data);
      return [];
    } catch (error) {
      console.error('❌ Warehouse Type Service (Company Only) Error:', error);
      return [];
    }
  },

  getAllWarehouseTypesByCompanyAndBranch: async (companyId: string, branchId: string): Promise<WarehouseTypeResponseDto[]> => {
    try {
      console.log('🔵 Warehouse Type Service - API çağrısı yapılıyor:', {
        endpoint: `${API_URL}/company/${companyId}/branch/${branchId}`,
        companyId,
        branchId
      });
      
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}/branch/${branchId}`);
      
      console.log('✅ Warehouse Type Service - Response alındı:', {
        status: response.status,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        data: response.data
      });
      
      const data: unknown = response.data;
      
      if (Array.isArray(data)) {
        console.log('📦 Direct array:', data.length, 'items');
        return data as WarehouseTypeResponseDto[];
      }
      
      if (Array.isArray((data as { content?: unknown[] })?.content)) {
        console.log('📦 Content array:', (data as { content: WarehouseTypeResponseDto[] }).content.length, 'items');
        return (data as { content: WarehouseTypeResponseDto[] }).content;
      }
      
      if (Array.isArray((data as { data?: unknown[] })?.data)) {
        console.log('📦 Data array:', (data as { data: WarehouseTypeResponseDto[] }).data.length, 'items');
        return (data as { data: WarehouseTypeResponseDto[] }).data;
      }
      
      console.warn('⚠️ Response formatı tanınmadı:', data);
      return [];
    } catch (error) {
      console.error('❌ Warehouse Type Service Error:', error);
      return [];
    }
  },

  getWarehouseTypeById: async (warehouseTypeId: string): Promise<WarehouseTypeResponseDto> => {
    try {
      const response = await axiosInstance.get<WarehouseTypeResponseDto>(`${API_URL}/${warehouseTypeId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching warehouse type with ID ${warehouseTypeId}:`, error);
      throw error;
    }
  },

  createWarehouseType: async (warehouseType: WarehouseTypeRequestDto): Promise<WarehouseTypeResponseDto> => {
    try {
      const response = await axiosInstance.post<WarehouseTypeResponseDto>(API_URL, warehouseType);
      return response.data;
    } catch (error) {
      console.error('Error creating warehouse type:', error);
      throw error;
    }
  },

  updateWarehouseType: async (warehouseTypeId: string, warehouseType: WarehouseTypeRequestDto): Promise<WarehouseTypeResponseDto> => {
    try {
      const response = await axiosInstance.put<WarehouseTypeResponseDto>(`${API_URL}/${warehouseTypeId}`, warehouseType);
      return response.data;
    } catch (error) {
      console.error(`Error updating warehouse type with ID ${warehouseTypeId}:`, error);
      throw error;
    }
  },

  deleteWarehouseType: async (warehouseTypeId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${warehouseTypeId}`);
    } catch (error) {
      console.error(`Error deleting warehouse type with ID ${warehouseTypeId}:`, error);
      throw error;
    }
  },
};





















































