import axiosInstance from '../config/axiosConfig';
import { CheckInRequestDto, CheckInResponseDto } from '../types/checkIn';

export const CheckInService = {
  /**
   * POST /api/v1/check-in
   * Yeni bir Çek Giriş işlemi oluşturur
   * Müşteri borcuna karşılık çek verir
   * Cari: ALACAKLANIR (CREDIT)
   * Portföy: BORÇLANIR (Çek Portföyüne girer)
   */
  createCheckIn: async (request: CheckInRequestDto): Promise<CheckInResponseDto> => {
    try {
      const response = await axiosInstance.post<CheckInResponseDto>(
        '/v1/check-in',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating check in:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/check-in/{id}
   * Mevcut bir Çek Giriş işlemini günceller
   */
  updateCheckIn: async (id: string, request: CheckInRequestDto): Promise<CheckInResponseDto> => {
    try {
      const response = await axiosInstance.put<CheckInResponseDto>(
        `/v1/check-in/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating check in ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/check-in/{id}
   * Bir Çek Giriş işlemini siler
   */
  deleteCheckIn: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/check-in/${id}`);
    } catch (error) {
      console.error(`Error deleting check in ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/check-in/{id}
   * ID'ye göre tek bir Çek Giriş işlemini getirir
   */
  getCheckInById: async (id: string): Promise<CheckInResponseDto> => {
    try {
      const response = await axiosInstance.get<CheckInResponseDto>(
        `/v1/check-in/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching check in ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/check-in/company/{companyId}
   * Bir şirkete ait tüm Çek Giriş işlemlerini listeler
   */
  getCheckInsByCompanyId: async (companyId: string): Promise<CheckInResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CheckInResponseDto[]>(
        `/v1/check-in/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching check ins for company ${companyId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/check-in/portfolio/{portfolioId}
   * Belirli bir Çek Portföyüne ait tüm Çek Giriş işlemlerini getirir
   */
  getCheckInsByPortfolioId: async (portfolioId: string): Promise<CheckInResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CheckInResponseDto[]>(
        `/v1/check-in/portfolio/${portfolioId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching check ins for portfolio ${portfolioId}:`, error);
      throw error;
    }
  },
};





