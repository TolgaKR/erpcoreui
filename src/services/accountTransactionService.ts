import axiosInstance from '../config/axiosConfig';
import { AccountTransactionRequestDto, AccountTransactionResponseDto } from '../types/accountTransaction';

export const AccountTransactionService = {
  // Belirli bir şirket ve şubeye ait tüm faturaları getirir
  getAllTransactionsByCompanyAndBranch: async (
    companyId: string,
    branchId: string
  ): Promise<AccountTransactionResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AccountTransactionResponseDto[]>(
        `/v1/account-transactions/company/${companyId}`
      );
      // Frontend'de branch filtrelemesi yapıyoruz
      return response.data.filter((tx: AccountTransactionResponseDto) => 
        !branchId || tx.branchId === branchId
      );
    } catch (error) {
      console.error('Error fetching account transactions:', error);
      throw error;
    }
  },

  // Belirli bir faturayı ID'sine göre getirir
  getTransactionById: async (transactionId: string): Promise<AccountTransactionResponseDto> => {
    try {
      const response = await axiosInstance.get<AccountTransactionResponseDto>(
        `/v1/account-transactions/${transactionId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching transaction with ID ${transactionId}:`, error);
      throw error;
    }
  },

  // Yeni bir fatura oluşturur
  createTransaction: async (
    transaction: AccountTransactionRequestDto
  ): Promise<AccountTransactionResponseDto> => {
    try {
      const response = await axiosInstance.post<AccountTransactionResponseDto>(
        '/v1/account-transactions',
        transaction
      );
      return response.data;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  },

  // Mevcut bir faturayı günceller
  updateTransaction: async (
    transactionId: string,
    transaction: AccountTransactionRequestDto
  ): Promise<AccountTransactionResponseDto> => {
    try {
      const response = await axiosInstance.put<AccountTransactionResponseDto>(
        `/v1/account-transactions/${transactionId}`,
        transaction
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating transaction with ID ${transactionId}:`, error);
      throw error;
    }
  },

  // Belirli bir faturayı siler
  deleteTransaction: async (transactionId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/account-transactions/${transactionId}`);
    } catch (error) {
      console.error(`Error deleting transaction with ID ${transactionId}:`, error);
      throw error;
    }
  },

  // Belge tipine göre faturaları getirir
  getTransactionsByType: async (
    companyId: string,
    branchId: string,
    documentType: string
  ): Promise<AccountTransactionResponseDto[]> => {
    try {
      // Backend artık branch'i destekliyor!
      const response = await axiosInstance.get<AccountTransactionResponseDto[]>(
        `/v1/account-transactions/company/${companyId}/branch/${branchId}/type/${documentType}`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching transactions by type:', error);
      throw error;
    }
  },

  // Tarih aralığına göre faturaları getirir (Z Raporu için)
  getAccountTransactionsByDateRange: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<AccountTransactionResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AccountTransactionResponseDto[]>(
        `/v1/account-transactions/company/${companyId}/date-range`,
        {
          params: { startDate, endDate }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching transactions by date range:', error);
      throw error;
    }
  },
};

