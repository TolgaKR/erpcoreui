import axiosInstance from '../config/axiosConfig';
import { ExpenditureReceiptRequestDto, ExpenditureReceiptResponseDto } from '../types/expenditureReceipt';

export const ExpenditureReceiptService = {
  /**
   * POST /api/v1/expenditure-receipts
   * Yeni bir Gider Pusulası oluşturur
   */
  createExpenditureReceipt: async (request: ExpenditureReceiptRequestDto): Promise<ExpenditureReceiptResponseDto> => {
    try {
      const response = await axiosInstance.post<ExpenditureReceiptResponseDto>(
        '/v1/expenditure-receipts',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating expenditure receipt:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/expenditure-receipts/{id}
   * Mevcut bir Gider Pusulasını günceller
   */
  updateExpenditureReceipt: async (id: string, request: ExpenditureReceiptRequestDto): Promise<ExpenditureReceiptResponseDto> => {
    try {
      const response = await axiosInstance.put<ExpenditureReceiptResponseDto>(
        `/v1/expenditure-receipts/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating expenditure receipt ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/expenditure-receipts/{id}
   * Bir Gider Pusulasını siler
   */
  deleteExpenditureReceipt: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/expenditure-receipts/${id}`);
    } catch (error) {
      console.error(`Error deleting expenditure receipt ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/expenditure-receipts/{id}
   * ID'ye göre tek bir Gider Pusulasını getirir
   */
  getExpenditureReceiptById: async (id: string): Promise<ExpenditureReceiptResponseDto> => {
    try {
      const response = await axiosInstance.get<ExpenditureReceiptResponseDto>(
        `/v1/expenditure-receipts/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching expenditure receipt ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/expenditure-receipts/company/{companyId}
   * Bir şirkete ait tüm Gider Pusulalarını listeler
   */
  getExpenditureReceiptsByCompanyId: async (companyId: string): Promise<ExpenditureReceiptResponseDto[]> => {
    try {
      const response = await axiosInstance.get<ExpenditureReceiptResponseDto[]>(
        `/v1/expenditure-receipts/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching expenditure receipts for company ${companyId}:`, error);
      throw error;
    }
  },
};



