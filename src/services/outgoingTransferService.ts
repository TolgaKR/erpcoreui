import axiosInstance from '../config/axiosConfig';
import { OutgoingTransferRequestDto, OutgoingTransferResponseDto } from '../types/outgoingTransfer';

export const OutgoingTransferService = {
  /**
   * POST /api/v1/outgoing-transfers
   * Yeni bir Giden Havale oluşturur (VE AccountMovement'a BORÇ kaydı atar).
   */
  createTransfer: async (request: OutgoingTransferRequestDto): Promise<OutgoingTransferResponseDto> => {
    try {
      const response = await axiosInstance.post<OutgoingTransferResponseDto>(
        '/v1/outgoing-transfers',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Error creating outgoing transfer:', error);
      throw error;
    }
  },

  /**
   * PUT /api/v1/outgoing-transfers/{id}
   * Mevcut bir Giden Havale kaydını günceller (VE AccountMovement kaydını günceller).
   */
  updateTransfer: async (id: string, request: OutgoingTransferRequestDto): Promise<OutgoingTransferResponseDto> => {
    try {
      const response = await axiosInstance.put<OutgoingTransferResponseDto>(
        `/v1/outgoing-transfers/${id}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating outgoing transfer ${id}:`, error);
      throw error;
    }
  },

  /**
   * DELETE /api/v1/outgoing-transfers/{id}
   * Bir Giden Havale kaydını siler (VE AccountMovement kaydını siler).
   */
  deleteTransfer: async (id: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/outgoing-transfers/${id}`);
    } catch (error) {
      console.error(`Error deleting outgoing transfer ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/outgoing-transfers/{id}
   * ID'ye göre tek bir Giden Havale belgesini getirir.
   */
  getTransferById: async (id: string): Promise<OutgoingTransferResponseDto> => {
    try {
      const response = await axiosInstance.get<OutgoingTransferResponseDto>(
        `/v1/outgoing-transfers/${id}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching outgoing transfer ${id}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/outgoing-transfers/company/{companyId}
   * Bir şirkete ait tüm Giden Havale belgelerini listeler.
   */
  getTransfersByCompanyId: async (companyId: string): Promise<OutgoingTransferResponseDto[]> => {
    try {
      const response = await axiosInstance.get<OutgoingTransferResponseDto[]>(
        `/v1/outgoing-transfers/company/${companyId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching outgoing transfers for company ${companyId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/outgoing-transfers/account/{accountId}
   * Bir cariye (tedarikçiye) giden tüm havaleleri listeler.
   */
  getTransfersByAccountId: async (accountId: string): Promise<OutgoingTransferResponseDto[]> => {
    try {
      const response = await axiosInstance.get<OutgoingTransferResponseDto[]>(
        `/v1/outgoing-transfers/account/${accountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching outgoing transfers for account ${accountId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/outgoing-transfers/bank-account/{bankAccountId}
   * Bir banka hesabından çıkan tüm havaleleri listeler.
   */
  getTransfersByBankAccountId: async (bankAccountId: string): Promise<OutgoingTransferResponseDto[]> => {
    try {
      const response = await axiosInstance.get<OutgoingTransferResponseDto[]>(
        `/v1/outgoing-transfers/bank-account/${bankAccountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching outgoing transfers for bank account ${bankAccountId}:`, error);
      throw error;
    }
  },
};


































