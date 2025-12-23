import axiosInstance from '../config/axiosConfig';
import { CashPaymentRequestDto, CashPaymentResponseDto } from '../types/cashPayment';

export const CashPaymentService = {
  /**
   * POST /api/v1/cash-payments
   * Yeni bir Tediye Makbuzu oluşturur
   */
  createPayment: async (request: CashPaymentRequestDto): Promise<CashPaymentResponseDto> => {
    try {
      const response = await axiosInstance.post<CashPaymentResponseDto>(
        '/v1/cash-payments',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating cash payment:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/cash-payments/{id}
   * Mevcut bir Tediye Makbuzunu günceller
   */
  updatePayment: async (id: string, request: CashPaymentRequestDto): Promise<CashPaymentResponseDto> => {
    try {
      const response = await axiosInstance.put<CashPaymentResponseDto>(
        `/v1/cash-payments/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating cash payment ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/cash-payments/{id}
   * Bir Tediye Makbuzunu siler
   */
  deletePayment: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/cash-payments/${id}`);
    } catch (error) {
      console.error(`Error deleting cash payment ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/cash-payments/{id}
   * ID'ye göre tek bir Tediye Makbuzunu getirir
   */
  getPaymentById: async (id: string): Promise<CashPaymentResponseDto> => {
    try {
      const response = await axiosInstance.get<CashPaymentResponseDto>(
        `/v1/cash-payments/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash payment ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/cash-payments/company/{companyId}
   * Bir şirkete ait tüm Tediye Makbuzlarını listeler
   */
  getPaymentsByCompanyId: async (companyId: string): Promise<CashPaymentResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CashPaymentResponseDto[]>(
        `/v1/cash-payments/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash payments for company ${companyId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/cash-payments/cash/{cashId}
   * Belirli bir Kasadan çıkan tüm Tediye fişlerini getirir
   */
  getPaymentsByCashId: async (cashId: string): Promise<CashPaymentResponseDto[]> => {
    try {
      const response = await axiosInstance.get<CashPaymentResponseDto[]>(
        `/v1/cash-payments/cash/${cashId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching cash payments for cash ${cashId}:`, error);
      throw error;
    }
  },
};


































