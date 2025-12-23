import axiosInstance from '../config/axiosConfig';
import { CashCollectionRequestDto, CashCollectionResponseDto } from '../types/cashCollection';

export const CashCollectionService = {
  /**
   * POST /api/v1/cash-collections
   * Yeni bir Tahsilat Makbuzu oluşturur
   */
  createCollection: async (request: CashCollectionRequestDto): Promise<CashCollectionResponseDto> => {
    try {
      const response = await axiosInstance.post<CashCollectionResponseDto>(
        '/v1/cash-collections',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating cash collection:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/cash-collections/{id}
   * Mevcut bir Tahsilat Makbuzunu günceller
   */
  updateCollection: async (id: string, request: CashCollectionRequestDto): Promise<CashCollectionResponseDto> => {
    try {
      const response = await axiosInstance.put<CashCollectionResponseDto>(
        `/v1/cash-collections/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating cash collection ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/cash-collections/{id}
   * Bir Tahsilat Makbuzunu siler
   */
  deleteCollection: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/cash-collections/${id}`);
    } catch (error) {
      console.error(`Error deleting cash collection ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/cash-collections/{id}
   * ID'ye göre tek bir Tahsilat Makbuzunu getirir
   */
  getCollectionById: async (id: string): Promise<CashCollectionResponseDto> => {
    try {
      const response = await axiosInstance.get<CashCollectionResponseDto>(
        `/v1/cash-collections/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash collection ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/cash-collections/company/{companyId}
   * Bir şirkete ait tüm Tahsilat Makbuzlarını listeler
   */
  getCollectionsByCompanyId: async (companyId: string): Promise<CashCollectionResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CashCollectionResponseDto[]>(
        `/v1/cash-collections/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash collections for company ${companyId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/cash-collections/cash/{cashId}
   * Belirli bir Kasaya ait tüm Tahsilat fişlerini getirir
   */
  getCollectionsByCashId: async (cashId: string): Promise<CashCollectionResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CashCollectionResponseDto[]>(
        `/v1/cash-collections/cash/${cashId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash collections for cash ${cashId}:`, error);
      throw error;
    }
  },
};


































