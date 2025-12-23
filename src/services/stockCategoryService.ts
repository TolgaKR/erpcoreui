import axiosInstance from '../config/axiosConfig';
import { StockCategoryRequestDto, StockCategoryResponseDto } from '../types/stockCategory';
import { apiRequestWithHeaders } from './api';

const API_URL = '/v1/stock-categories';

export const StockCategoryService = {
  // Tüm stok kategorilerini getirir
  getAllStockCategories: async (companyId?: string): Promise<StockCategoryResponseDto[]> => {
    try {
      const config = companyId ? { headers: { companyId } } : {};
      const response = await axiosInstance.get<StockCategoryResponseDto[]>(API_URL, config);
      return response.data;
    } catch (error) {
      console.error('Error fetching stock categories:', error);
      throw error;
    }
  },

  // ID'ye göre stok kategorisi getirir
  getStockCategoryById: async (categoryId: string, companyId?: string): Promise<StockCategoryResponseDto> => {
    try {
      const config = companyId ? { headers: { companyId } } : {};
      const response = await axiosInstance.get<StockCategoryResponseDto>(`${API_URL}/${categoryId}`, config);
      return response.data;
    } catch (error) {
      console.error(`Error fetching stock category with ID ${categoryId}:`, error);
      throw error;
    }
  },

  // Yeni stok kategorisi oluşturur
  createStockCategory: async (category: StockCategoryRequestDto, companyId?: string): Promise<StockCategoryResponseDto> => {
    try {
      const headers: Record<string, string> = {};
      if (companyId || category.companyId) {
        headers.companyId = companyId || category.companyId!;
      }
      const response = await axiosInstance.post<StockCategoryResponseDto>(API_URL, category, { headers });
      return response.data;
    } catch (error) {
      console.error('Error creating stock category:', error);
      throw error;
    }
  },

  // Mevcut stok kategorisini günceller
  updateStockCategory: async (categoryId: string, category: StockCategoryRequestDto, companyId?: string): Promise<StockCategoryResponseDto> => {
    try {
      const headers: Record<string, string> = {};
      if (companyId || category.companyId) {
        headers.companyId = companyId || category.companyId!;
      }
      const response = await axiosInstance.put<StockCategoryResponseDto>(`${API_URL}/${categoryId}`, category, { headers });
      return response.data;
    } catch (error) {
      console.error(`Error updating stock category with ID ${categoryId}:`, error);
      throw error;
    }
  },

  // Stok kategorisini siler
  deleteStockCategory: async (categoryId: string, companyId: string, userId: string): Promise<void> => {
    try {
      const headers = { companyId, userId };
      await axiosInstance.delete(`${API_URL}/${categoryId}`, { headers });
    } catch (error) {
      console.error(`Error deleting stock category with ID ${categoryId}:`, error);
      throw error;
    }
  },
};

// Tüm kategorileri listeler. (GET /api/v1/stock-categories)
export const getAllStockCategories = (companyId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;

  return apiRequestWithHeaders<StockCategoryResponseDto[]>(API_URL, {}, headers);
};

// Mevcut bir kategori kaydını günceller. (PUT /api/v1/stock-categories/{categoryId})
export const updateStockCategory = (categoryId: string, request: StockCategoryRequestDto, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders<StockCategoryResponseDto>(`${API_URL}/${categoryId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  }, headers);
};

// Bir kategori kaydını siler. (DELETE /api/v1/stock-categories/{categoryId})
export const deleteStockCategory = (categoryId: string, companyId?: string, userId?: string) => {
  const headers: Record<string, string> = {};
  if (companyId) headers['companyId'] = companyId;
  if (userId) headers['userId'] = userId;

  return apiRequestWithHeaders(`${API_URL}/${categoryId}`, {
    method: 'DELETE',
  }, headers);
};






