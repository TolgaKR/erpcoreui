import axiosInstance from '../config/axiosConfig';
import { ExpenseVoucherRequestDto, ExpenseVoucherResponseDto } from '../types/expenseVoucher';

export const ExpenseVoucherService = {
  /**
   * POST /api/v1/expense-vouchers
   * Yeni bir Gider Makbuzu oluşturur
   */
  createExpenseVoucher: async (request: ExpenseVoucherRequestDto): Promise<ExpenseVoucherResponseDto> => {
    try {
      const response = await axiosInstance.post<ExpenseVoucherResponseDto>(
        '/v1/expense-vouchers',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating expense voucher:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/expense-vouchers/{id}
   * Mevcut bir Gider Makbuzunu günceller
   */
  updateExpenseVoucher: async (id: string, request: ExpenseVoucherRequestDto): Promise<ExpenseVoucherResponseDto> => {
    try {
      const response = await axiosInstance.put<ExpenseVoucherResponseDto>(
        `/v1/expense-vouchers/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating expense voucher ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/expense-vouchers/{id}
   * Bir Gider Makbuzunu siler
   */
  deleteExpenseVoucher: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/expense-vouchers/${id}`);
    } catch (error) {
      console.error(`Error deleting expense voucher ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/expense-vouchers/{id}
   * ID'ye göre tek bir Gider Makbuzunu getirir
   */
  getExpenseVoucherById: async (id: string): Promise<ExpenseVoucherResponseDto> => {
    try {
      const response = await axiosInstance.get<ExpenseVoucherResponseDto>(
        `/v1/expense-vouchers/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching expense voucher ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/expense-vouchers/company/{companyId}
   * Bir şirkete ait tüm Gider Makbuzlarını listeler
   */
  getExpenseVouchersByCompanyId: async (companyId: string): Promise<ExpenseVoucherResponseDto[]> => {
    try {
      const response = await axiosInstance.get<ExpenseVoucherResponseDto[]>(
        `/v1/expense-vouchers/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching expense vouchers for company ${companyId}:`, error);
      throw error;
    }
  },
};



