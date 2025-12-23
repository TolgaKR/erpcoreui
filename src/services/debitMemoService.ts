import axiosInstance from '../config/axiosConfig';
import { DebitMemoRequestDto, DebitMemoResponseDto } from '../types/debitMemo';

export const DebitMemoService = {
  /**
   * POST /api/v1/debit-memos
   * Yeni bir Borç Dekontu oluşturur
   */
  createMemo: async (request: DebitMemoRequestDto): Promise<DebitMemoResponseDto> => {
    try {
      const response = await axiosInstance.post<DebitMemoResponseDto>(
        '/v1/debit-memos',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating debit memo:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/debit-memos/{id}
   * Mevcut bir Borç Dekontunu günceller
   */
  updateMemo: async (id: string, request: DebitMemoRequestDto): Promise<DebitMemoResponseDto> => {
    try {
      const response = await axiosInstance.put<DebitMemoResponseDto>(
        `/v1/debit-memos/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating debit memo ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/debit-memos/{id}
   * Bir Borç Dekontunu siler
   */
  deleteMemo: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/debit-memos/${id}`);
    } catch (error) {
      console.error(`Error deleting debit memo ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/debit-memos/{id}
   * ID'ye göre tek bir Borç Dekontunu getirir
   */
  getMemoById: async (id: string): Promise<DebitMemoResponseDto> => {
    try {
      const response = await axiosInstance.get<DebitMemoResponseDto>(
        `/v1/debit-memos/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching debit memo ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/debit-memos/company/{companyId}
   * Bir şirkete ait tüm Borç Dekontlarını listeler
   */
  getMemosByCompanyId: async (companyId: string): Promise<DebitMemoResponseDto[]> => {
    try {
      const response = await axiosInstance.get<DebitMemoResponseDto[]>(
        `/v1/debit-memos/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching debit memos for company ${companyId}:`, error);
      throw error;
    }
  },
};


































