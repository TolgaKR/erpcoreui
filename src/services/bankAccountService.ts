import axiosInstance from '../config/axiosConfig';
import { BankAccountRequestDto, BankAccountResponseDto } from '../types/bankAccount';

export const BankAccountService = {
  // Belirli bir şirkete ait TÜM banka hesap kartlarını getirir.
  getAllBankAccountsByCompany: async (companyId: string): Promise<BankAccountResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`/v1/bank-accounts/company/${companyId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as BankAccountResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: BankAccountResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: BankAccountResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching bank accounts by company:', error);
      return [];
    }
  },

  // Belirli bir şirket ve şubeye ait tüm banka hesap kartlarını getirir.
  getAllBankAccountsByCompanyAndBranch: async (companyId: string, branchId: string): Promise<BankAccountResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`/v1/bank-accounts/company/${companyId}/branch/${branchId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as BankAccountResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: BankAccountResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: BankAccountResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching bank accounts:', error);
      return [];
    }
  },

  // Belirli bir banka hesap kartını ID'sine göre getirir.
  getBankAccountById: async (bankAccountId: string): Promise<BankAccountResponseDto> => {
    try {
      const response = await axiosInstance.get<BankAccountResponseDto>(`/v1/bank-accounts/${bankAccountId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching bank account with ID ${bankAccountId}:`, error);
      throw error;
    }
  },

  // Yeni bir banka hesap kartı oluşturur.
  createBankAccount: async (bankAccount: BankAccountRequestDto): Promise<BankAccountResponseDto> => {
    try {
      const response = await axiosInstance.post<BankAccountResponseDto>('/v1/bank-accounts', bankAccount);
      return response.data;
    } catch (error) {
      console.error('Error creating bank account:', error);
      throw error;
    }
  },

  // Mevcut bir banka hesap kartını günceller.
  updateBankAccount: async (bankAccountId: string, bankAccount: BankAccountRequestDto): Promise<BankAccountResponseDto> => {
    try {
      const response = await axiosInstance.put<BankAccountResponseDto>(`/v1/bank-accounts/${bankAccountId}`, bankAccount);
      return response.data;
    } catch (error) {
      console.error(`Error updating bank account with ID ${bankAccountId}:`, error);
      throw error;
    }
  },

  // Belirli bir banka hesap kartını siler.
  deleteBankAccount: async (bankAccountId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/bank-accounts/${bankAccountId}`);
    } catch (error) {
      console.error(`Error deleting bank account with ID ${bankAccountId}:`, error);
      throw error;
    }
  },
};



