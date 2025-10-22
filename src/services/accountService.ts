import axiosInstance from '../config/axiosConfig';
import { AccountRequestDto, AccountResponseDto } from '../types/account';

export const AccountService = {
  // Belirli bir şirket ve şubeye ait tüm cari kartlarını getirir.
  getAllAccountsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<AccountResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AccountResponseDto[]>(`/api/account/${companyId}/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching accounts:', error);
      throw error;
    }
  },

  // Belirli bir cari kartı ID'sine göre getirir.
  getAccountById: async (accountId: string): Promise<AccountResponseDto> => {
    try {
      const response = await axiosInstance.get<AccountResponseDto>(`/api/account/${accountId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching account with ID ${accountId}:`, error);
      throw error;
    }
  },

  // Yeni bir cari kartı oluşturur.
  createAccount: async (account: AccountRequestDto): Promise<AccountResponseDto> => {
    try {
      const response = await axiosInstance.post<AccountResponseDto>('/api/account', account);
      return response.data;
    } catch (error) {
      console.error('Error creating account:', error);
      throw error;
    }
  },

  // Mevcut bir cari kartı günceller.
  updateAccount: async (accountId: string, account: AccountRequestDto): Promise<AccountResponseDto> => {
    try {
      const response = await axiosInstance.put<AccountResponseDto>(`/api/account/${accountId}`, account);
      return response.data;
    } catch (error) {
      console.error(`Error updating account with ID ${accountId}:`, error);
      throw error;
    }
  },

  // Belirli bir cari kartı siler.
  deleteAccount: async (accountId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/api/account/${accountId}`);
    } catch (error) {
      console.error(`Error deleting account with ID ${accountId}:`, error);
      throw error;
    }
  },
};






