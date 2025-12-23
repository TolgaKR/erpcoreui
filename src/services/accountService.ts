import axiosInstance from '../config/axiosConfig';
import { AccountRequestDto, AccountResponseDto } from '../types/account';

export const AccountService = {
  // Belirli bir şirkete ait TÜM cari kartlarını getirir.
  getAllAccountsByCompany: async (companyId: string): Promise<AccountResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AccountResponseDto[]>(`/v1/accounts/company/${companyId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching accounts by company:', error);
      throw error;
    }
  },

  // Belirli bir şirket ve şubeye ait tüm cari kartlarını getirir.
  getAllAccountsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<AccountResponseDto[]> => {
    try {
      // Backend endpoint: /api/v1/accounts/company/{companyId}/branch/{branchId}
      const response = await axiosInstance.get<AccountResponseDto[]>(`/v1/accounts/company/${companyId}/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching accounts:', error);
      throw error;
    }
  },

  // Belirli bir cari kartı ID'sine göre getirir.
  getAccountById: async (accountId: string): Promise<AccountResponseDto> => {
    try {
      const response = await axiosInstance.get<AccountResponseDto>(`/v1/accounts/${accountId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching account with ID ${accountId}:`, error);
      throw error;
    }
  },

  // Yeni bir cari kartı oluşturur.
  createAccount: async (account: AccountRequestDto): Promise<AccountResponseDto> => {
    try {
      const response = await axiosInstance.post<AccountResponseDto>('/v1/accounts', account);
      return response.data;
    } catch (error) {
      console.error('Error creating account:', error);
      throw error;
    }
  },

  // Mevcut bir cari kartı günceller.
  updateAccount: async (accountId: string, account: AccountRequestDto): Promise<AccountResponseDto> => {
    try {
      const response = await axiosInstance.put<AccountResponseDto>(`/v1/accounts/${accountId}`, account);
      return response.data;
    } catch (error) {
      console.error(`Error updating account with ID ${accountId}:`, error);
      throw error;
    }
  },

  // Belirli bir cari kartı siler.
  deleteAccount: async (accountId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/api/accounts/${accountId}`);
    } catch (error) {
      console.error(`Error deleting account with ID ${accountId}:`, error);
      throw error;
    }
  },
};






