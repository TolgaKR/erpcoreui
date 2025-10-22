import axiosInstance from '../config/axiosConfig';
import { WarehouseRequestDto, WarehouseResponseDto } from '../types/warehouse';

export const WarehouseService = {
  // Belirli bir şirket ve şubeye ait tüm depoları getirir.
  getAllWarehousesByCompanyAndBranch: async (companyId: string, branchId: string): Promise<WarehouseResponseDto[]> => {
    try {
      const response = await axiosInstance.get<WarehouseResponseDto[]>(`/api/warehouses/company/${companyId}/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      throw error;
    }
  },

  // Belirli bir depoyu ID'sine göre getirir.
  getWarehouseById: async (warehouseId: string): Promise<WarehouseResponseDto> => {
    try {
      const response = await axiosInstance.get<WarehouseResponseDto>(`/api/warehouses/${warehouseId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching warehouse with ID ${warehouseId}:`, error);
      throw error;
    }
  },

  // Yeni bir depo oluşturur.
  createWarehouse: async (warehouse: WarehouseRequestDto): Promise<WarehouseResponseDto> => {
    try {
      const response = await axiosInstance.post<WarehouseResponseDto>('/api/warehouses', warehouse);
      return response.data;
    } catch (error) {
      console.error('Error creating warehouse:', error);
      throw error;
    }
  },

  // Mevcut bir depoyu günceller.
  updateWarehouse: async (warehouseId: string, warehouse: WarehouseRequestDto): Promise<WarehouseResponseDto> => {
    try {
      const response = await axiosInstance.put<WarehouseResponseDto>(`/api/warehouses/${warehouseId}`, warehouse);
      return response.data;
    } catch (error) {
      console.error(`Error updating warehouse with ID ${warehouseId}:`, error);
      throw error;
    }
  },

  // Belirli bir depoyu siler.
  deleteWarehouse: async (warehouseId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/api/warehouses/${warehouseId}`);
    } catch (error) {
      console.error(`Error deleting warehouse with ID ${warehouseId}:`, error);
      throw error;
    }
  },
};















