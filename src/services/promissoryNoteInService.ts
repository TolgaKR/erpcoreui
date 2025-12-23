import axiosInstance from '../config/axiosConfig';
import { PromissoryNoteInRequestDto, PromissoryNoteInResponseDto } from '../types/promissoryNoteIn';

export const PromissoryNoteInService = {
  /**
   * POST /api/v1/note-in
   * Yeni bir Senet Giriş işlemi oluşturur
   * Müşteri borcuna karşılık senet verir
   * Cari: ALACAKLANIR (CREDIT)
   */
  createPromissoryNoteIn: async (request: PromissoryNoteInRequestDto): Promise<PromissoryNoteInResponseDto> => {
    try {
      const response = await axiosInstance.post<PromissoryNoteInResponseDto>(
        '/v1/note-in',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating promissory note in:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/note-in/{id}
   * Mevcut bir Senet Giriş işlemini günceller
   */
  updatePromissoryNoteIn: async (id: string, request: PromissoryNoteInRequestDto): Promise<PromissoryNoteInResponseDto> => {
    try {
      const response = await axiosInstance.put<PromissoryNoteInResponseDto>(
        `/v1/note-in/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating promissory note in ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/note-in/{id}
   * Bir Senet Giriş işlemini siler
   */
  deletePromissoryNoteIn: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/note-in/${id}`);
    } catch (error) {
      console.error(`Error deleting promissory note in ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/note-in/{id}
   * ID'ye göre tek bir Senet Giriş işlemini getirir
   */
  getPromissoryNoteInById: async (id: string): Promise<PromissoryNoteInResponseDto> => {
    try {
      const response = await axiosInstance.get<PromissoryNoteInResponseDto>(
        `/v1/note-in/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching promissory note in ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/note-in/company/{companyId}
   * Bir şirkete ait tüm Senet Giriş işlemlerini listeler
   */
  getPromissoryNoteInsByCompanyId: async (companyId: string): Promise<PromissoryNoteInResponseDto[]> => {
    try {
      const response = await axiosInstance.get<PromissoryNoteInResponseDto[]>(
        `/v1/note-in/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching promissory note ins for company ${companyId}:`, error);
      throw error;
    }
  },
};

