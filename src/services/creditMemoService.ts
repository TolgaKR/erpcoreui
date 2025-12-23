import axiosInstance from '../config/axiosConfig';
import { CreditMemoRequestDto, CreditMemoResponseDto } from '../types/creditMemo';

export const CreditMemoService = {
  /**
   * POST /api/v1/credit-memos
   * Yeni bir Alacak Dekontu oluşturur
   */
  createMemo: async (request: CreditMemoRequestDto): Promise<CreditMemoResponseDto> => {
    try {
      const response = await axiosInstance.post<CreditMemoResponseDto>(
        '/v1/credit-memos',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating credit memo:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/credit-memos/{id}
   * Mevcut bir Alacak Dekontunu günceller
   */
  updateMemo: async (id: string, request: CreditMemoRequestDto): Promise<CreditMemoResponseDto> => {
    try {
      const response = await axiosInstance.put<CreditMemoResponseDto>(
        `/v1/credit-memos/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating credit memo ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/credit-memos/{id}
   * Bir Alacak Dekontunu siler
   */
  deleteMemo: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/credit-memos/${id}`);
    } catch (error) {
      console.error(`Error deleting credit memo ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/credit-memos/{id}
   * ID'ye göre tek bir Alacak Dekontunu getirir
   */
  getMemoById: async (id: string): Promise<CreditMemoResponseDto> => {
    try {
      const response = await axiosInstance.get<CreditMemoResponseDto>(
        `/v1/credit-memos/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching credit memo ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/credit-memos/company/{companyId}
   * Bir şirkete ait tüm Alacak Dekontlarını listeler
   */
  getMemosByCompanyId: async (companyId: string): Promise<CreditMemoResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CreditMemoResponseDto[]>(
        `/v1/credit-memos/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching credit memos for company ${companyId}:`, error);
      throw error;
    }
  },
};


































