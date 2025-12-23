import axiosInstance from '../config/axiosConfig';
import { CheckOutRequestDto, CheckOutResponseDto } from '../types/checkOut';

export const CheckOutService = {
  /**
   * POST /api/v1/check-out
   * Yeni bir Çek Çıkış işlemi oluşturur
   * Müşteriye ödeme yapılır (çek verilir)
   * Cari: BORÇLANIR (DEBIT)
   */
  createCheckOut: async (request: CheckOutRequestDto): Promise<CheckOutResponseDto> => {
    try {
      const response = await axiosInstance.post<CheckOutResponseDto>(
        '/v1/check-out',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating check out:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/check-out/{id}
   * Mevcut bir Çek Çıkış işlemini günceller
   */
  updateCheckOut: async (id: string, request: CheckOutRequestDto): Promise<CheckOutResponseDto> => {
    try {
      const response = await axiosInstance.put<CheckOutResponseDto>(
        `/v1/check-out/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating check out ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/check-out/{id}
   * Bir Çek Çıkış işlemini siler
   */
  deleteCheckOut: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/check-out/${id}`);
    } catch (error) {
      console.error(`Error deleting check out ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/check-out/{id}
   * ID'ye göre tek bir Çek Çıkış işlemini getirir
   */
  getCheckOutById: async (id: string): Promise<CheckOutResponseDto> => {
    try {
      const response = await axiosInstance.get<CheckOutResponseDto>(
        `/v1/check-out/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching check out ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/check-out/company/{companyId}
   * Bir şirkete ait tüm Çek Çıkış işlemlerini listeler
   */
  getCheckOutsByCompanyId: async (companyId: string): Promise<CheckOutResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CheckOutResponseDto[]>(
        `/v1/check-out/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching check outs for company ${companyId}:`, error);
      throw error;
    }
  },
};





