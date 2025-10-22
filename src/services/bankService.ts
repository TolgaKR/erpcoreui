import axiosInstance from '../config/axiosConfig';
import { BankRequestDto, BankResponseDto } from '../types/bank';

export const BankService = {
  // Belirli bir şirket ve şubeye ait tüm banka kartlarını getirir.
  getAllBanksByCompanyAndBranch: async (companyId: string, branchId: string): Promise<BankResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`/api/banks/company/${companyId}/branch/${branchId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as BankResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: BankResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: BankResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching banks:', error);
      return [];
    }
  },

  // Belirli bir banka kartını ID'sine göre getirir.
  getBankById: async (bankId: string): Promise<BankResponseDto> => {
    try {
      const response = await axiosInstance.get<BankResponseDto>(`/api/banks/${bankId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching bank with ID ${bankId}:`, error);
      throw error;
    }
  },

  // Yeni bir banka kartı oluşturur.
  createBank: async (bank: BankRequestDto): Promise<BankResponseDto> => {
    try {
      const response = await axiosInstance.post<BankResponseDto>('/api/banks', bank);
      return response.data;
    } catch (error) {
      console.error('Error creating bank:', error);
      throw error;
    }
  },

  // Mevcut bir banka kartını günceller.
  updateBank: async (bankId: string, bank: BankRequestDto): Promise<BankResponseDto> => {
    try {
      const response = await axiosInstance.put<BankResponseDto>(`/api/banks/${bankId}`, bank);
      return response.data;
    } catch (error) {
      console.error(`Error updating bank with ID ${bankId}:`, error);
      throw error;
    }
  },

  // Belirli bir banka kartını siler.
  deleteBank: async (bankId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/api/banks/${bankId}`);
    } catch (error) {
      console.error(`Error deleting bank with ID ${bankId}:`, error);
      throw error;
    }
  },
};



