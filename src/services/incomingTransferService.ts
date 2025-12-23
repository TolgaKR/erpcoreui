import axiosInstance from '../config/axiosConfig';
import { IncomingTransferRequestDto, IncomingTransferResponseDto } from '../types/incomingTransfer';

export const IncomingTransferService = {
  /**
   * POST /api/v1/incoming-transfers
   * Yeni bir Gelen Havale oluşturur (VE AccountMovement'a ALACAK kaydı atar).
   */
  createTransfer: async (request: IncomingTransferRequestDto): Promise<IncomingTransferResponseDto> => {
    try {
      const response = await axiosInstance.post<IncomingTransferResponseDto>(
        '/v1/incoming-transfers',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating incoming transfer:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/incoming-transfers/{id}
   * Mevcut bir Gelen Havale kaydını günceller (VE AccountMovement kaydını günceller).
   */
  updateTransfer: async (id: string, request: IncomingTransferRequestDto): Promise<IncomingTransferResponseDto> => {
    try {
      const response = await axiosInstance.put<IncomingTransferResponseDto>(
        `/v1/incoming-transfers/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating incoming transfer ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/incoming-transfers/{id}
   * Bir Gelen Havale kaydını siler (VE AccountMovement kaydını siler).
   */
  deleteTransfer: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/incoming-transfers/${id}`);
    } catch (error) {
      console.error(`Error deleting incoming transfer ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/incoming-transfers/{id}
   * ID'ye göre tek bir Gelen Havale belgesini getirir.
   */
  getTransferById: async (id: string): Promise<IncomingTransferResponseDto> => {
    try {
      const response = await axiosInstance.get<IncomingTransferResponseDto>(
        `/v1/incoming-transfers/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching incoming transfer ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/incoming-transfers/company/{companyId}
   * Bir şirkete ait tüm Gelen Havale belgelerini listeler.
   */
  getTransfersByCompanyId: async (companyId: string): Promise<IncomingTransferResponseDto[]> => {
    try {
      const response = await axiosInstance.get<IncomingTransferResponseDto[]>(
        `/v1/incoming-transfers/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching incoming transfers for company ${companyId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/incoming-transfers/account/{accountId}
   * Bir cariden (müşteriden) gelen tüm havaleleri listeler.
   */
  getTransfersByAccountId: async (accountId: string): Promise<IncomingTransferResponseDto[]> => {
    try {
      const response = await axiosInstance.get<IncomingTransferResponseDto[]>(
        `/v1/incoming-transfers/account/${accountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching incoming transfers for account ${accountId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/incoming-transfers/bank-account/{bankAccountId}
   * Bir banka hesabına gelen tüm havaleleri listeler.
   */
  getTransfersByBankAccountId: async (bankAccountId: string): Promise<IncomingTransferResponseDto[]> => {
    try {
      const response = await axiosInstance.get<IncomingTransferResponseDto[]>(
        `/v1/incoming-transfers/bank-account/${bankAccountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching incoming transfers for bank account ${bankAccountId}:`, error);
      throw error;
    }
  },
};


































