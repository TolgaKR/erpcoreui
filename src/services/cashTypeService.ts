import axiosInstance from '../config/axiosConfig';
import { CashTypeRequestDto, CashTypeResponseDto } from '../types/cashType';

const API_URL = '/api/cash-types';

export const CashTypeService = {
  // Belirli bir şirkete ait tüm kasa tipi kartlarını getirir.
  getAllCashTypesByCompany: async (companyId: string): Promise<CashTypeResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as CashTypeResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: CashTypeResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: CashTypeResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching cash types:', error);
      return [];
    }
  },

  // Belirli bir kasa tipi kartını ID'sine göre getirir.
  getCashTypeById: async (cashTypeId: string): Promise<CashTypeResponseDto> => {
    try {
      const response = await axiosInstance.get<CashTypeResponseDto>(`${API_URL}/${cashTypeId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash type with ID ${cashTypeId}:`, error);
      throw error;
    }
  },

  // Yeni bir kasa tipi kartı oluşturur.
  createCashType: async (cashType: CashTypeRequestDto): Promise<CashTypeResponseDto> => {
    try {
      const response = await axiosInstance.post<CashTypeResponseDto>(API_URL, cashType);
      return response.data;
    } catch (error) {
      console.error('Error creating cash type:', error);
      throw error;
    }
  },

  // Mevcut bir kasa tipi kartını günceller.
  updateCashType: async (cashTypeId: string, cashType: CashTypeRequestDto): Promise<CashTypeResponseDto> => {
    try {
      const response = await axiosInstance.put<CashTypeResponseDto>(`${API_URL}/${cashTypeId}`, cashType);
      return response.data;
    } catch (error) {
      console.error(`Error updating cash type with ID ${cashTypeId}:`, error);
      throw error;
    }
  },

  // Belirli bir kasa tipi kartını siler.
  deleteCashType: async (cashTypeId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${cashTypeId}`);
    } catch (error) {
      console.error(`Error deleting cash type with ID ${cashTypeId}:`, error);
      throw error;
    }
  },
};



