import axiosInstance from '../config/axiosConfig';
import { CheckPortfolioRequestDto, CheckPortfolioResponseDto } from '../types/checkPortfolio';

export const CheckPortfolioService = {
  // Belirli bir şirket ve şubeye ait tüm çek portföylerini getirir.
  getAllCheckPortfoliosByCompanyAndBranch: async (companyId: string, branchId: string): Promise<CheckPortfolioResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`/v1/check-portfolios/company/${companyId}/branch/${branchId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as CheckPortfolioResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: CheckPortfolioResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: CheckPortfolioResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching check portfolios:', error);
      return [];
    }
  },

  // Belirli bir çek portföyünü ID'sine göre getirir.
  getCheckPortfolioById: async (checkPortfolioId: string): Promise<CheckPortfolioResponseDto> => {
    try {
      const response = await axiosInstance.get<CheckPortfolioResponseDto>(`/v1/check-portfolios/${checkPortfolioId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching check portfolio with ID ${checkPortfolioId}:`, error);
      throw error;
    }
  },

  // Yeni bir çek portföyü oluşturur.
  createCheckPortfolio: async (checkPortfolio: CheckPortfolioRequestDto): Promise<CheckPortfolioResponseDto> => {
    try {
      const response = await axiosInstance.post<CheckPortfolioResponseDto>('/v1/check-portfolios', checkPortfolio);
      return response.data;
    } catch (error) {
      console.error('Error creating check portfolio:', error);
      throw error;
    }
  },

  // Mevcut bir çek portföyünü günceller.
  updateCheckPortfolio: async (checkPortfolioId: string, checkPortfolio: CheckPortfolioRequestDto): Promise<CheckPortfolioResponseDto> => {
    try {
      const response = await axiosInstance.put<CheckPortfolioResponseDto>(`/v1/check-portfolios/${checkPortfolioId}`, checkPortfolio);
      return response.data;
    } catch (error) {
      console.error(`Error updating check portfolio with ID ${checkPortfolioId}:`, error);
      throw error;
    }
  },

  // Belirli bir çek portföyünü siler.
  deleteCheckPortfolio: async (checkPortfolioId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/check-portfolios/${checkPortfolioId}`);
    } catch (error) {
      console.error(`Error deleting check portfolio with ID ${checkPortfolioId}:`, error);
      throw error;
    }
  },
};





