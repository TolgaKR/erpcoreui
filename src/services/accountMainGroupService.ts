import axiosInstance from '../config/axiosConfig';
import { AccountMainGroupRequestDto, AccountMainGroupResponseDto } from '../types/accountMainGroup';

const API_URL = '/api/account-main-groups';

export const AccountMainGroupService = {
  // Belirli bir şirkete ait tüm ana hesap grup kartlarını getirir.
  getAllAccountMainGroupsByCompany: async (companyId: string): Promise<AccountMainGroupResponseDto[]> => {
    try {
      const response = await axiosInstance.get<AccountMainGroupResponseDto[]>(`${API_URL}/company/${companyId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching account main groups:', error);
      throw error;
    }
  },

  // Belirli bir ana hesap grup kartını ID'sine göre getirir.
  getAccountMainGroupById: async (mainGroupId: string): Promise<AccountMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.get<AccountMainGroupResponseDto>(`${API_URL}/${mainGroupId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching account main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },

  // Yeni bir ana hesap grup kartı oluşturur.
  createAccountMainGroup: async (accountMainGroup: AccountMainGroupRequestDto): Promise<AccountMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.post<AccountMainGroupResponseDto>(API_URL, accountMainGroup);
      return response.data;
    } catch (error) {
      console.error('Error creating account main group:', error);
      throw error;
    }
  },

  // Mevcut bir ana hesap grup kartını günceller.
  updateAccountMainGroup: async (mainGroupId: string, accountMainGroup: AccountMainGroupRequestDto): Promise<AccountMainGroupResponseDto> => {
    try {
      const response = await axiosInstance.put<AccountMainGroupResponseDto>(`${API_URL}/${mainGroupId}`, accountMainGroup);
      return response.data;
    } catch (error) {
      console.error(`Error updating account main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },

  // Belirli bir ana hesap grup kartını siler.
  deleteAccountMainGroup: async (mainGroupId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${mainGroupId}`);
    } catch (error) {
      console.error(`Error deleting account main group with ID ${mainGroupId}:`, error);
      throw error;
    }
  },
};





