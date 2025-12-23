import axiosInstance from '../config/axiosConfig';
import { PromissoryNoteOutRequestDto, PromissoryNoteOutResponseDto } from '../types/promissoryNoteOut';

export const PromissoryNoteOutService = {
  /**
   * POST /api/v1/note-out
   * Yeni bir Senet Çıkış işlemi oluşturur
   * Müşteriye ödeme yapılır (senet verilir)
   * Cari: BORÇLANIR (DEBIT)
   */
  createPromissoryNoteOut: async (request: PromissoryNoteOutRequestDto): Promise<PromissoryNoteOutResponseDto> => {
    try {
      const response = await axiosInstance.post<PromissoryNoteOutResponseDto>(
        '/v1/note-out',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating promissory note out:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/note-out/{id}
   * Mevcut bir Senet Çıkış işlemini günceller
   */
  updatePromissoryNoteOut: async (id: string, request: PromissoryNoteOutRequestDto): Promise<PromissoryNoteOutResponseDto> => {
    try {
      const response = await axiosInstance.put<PromissoryNoteOutResponseDto>(
        `/v1/note-out/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating promissory note out ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/note-out/{id}
   * Bir Senet Çıkış işlemini siler
   */
  deletePromissoryNoteOut: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/note-out/${id}`);
    } catch (error) {
      console.error(`Error deleting promissory note out ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/note-out/{id}
   * ID'ye göre tek bir Senet Çıkış işlemini getirir
   */
  getPromissoryNoteOutById: async (id: string): Promise<PromissoryNoteOutResponseDto> => {
    try {
      const response = await axiosInstance.get<PromissoryNoteOutResponseDto>(
        `/v1/note-out/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching promissory note out ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/note-out/company/{companyId}
   * Bir şirkete ait tüm Senet Çıkış işlemlerini listeler
   */
  getPromissoryNoteOutsByCompanyId: async (companyId: string): Promise<PromissoryNoteOutResponseDto[]> => {
    try {
      const response = await axiosInstance.get<PromissoryNoteOutResponseDto[]>(
        `/v1/note-out/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching promissory note outs for company ${companyId}:`, error);
      throw error;
    }
  },
};





