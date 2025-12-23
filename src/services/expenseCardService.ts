import axiosInstance from '../config/axiosConfig';
import { ExpenseCardRequestDto, ExpenseCardResponseDto } from '../types/expense';

const API_URL = '/v1/cost-cards';

export const ExpenseCardService = {
  // Belirli bir şirkete ait tüm masraf kartlarını getirir.
  getAllExpenseCardsByCompany: async (companyId: string): Promise<ExpenseCardResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as ExpenseCardResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: ExpenseCardResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: ExpenseCardResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching expense cards:', error);
      return [];
    }
  },

  // Belirli bir masraf kartını ID'sine göre getirir.
  getExpenseCardById: async (expenseId: string): Promise<ExpenseCardResponseDto> => {
    try {
      const response = await axiosInstance.get<ExpenseCardResponseDto>(`${API_URL}/${expenseId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching expense card with ID ${expenseId}:`, error);
      throw error;
    }
  },

  // Yeni bir masraf kartı oluşturur.
  createExpenseCard: async (expenseCard: ExpenseCardRequestDto): Promise<ExpenseCardResponseDto> => {
    try {
      console.log('📤 Gider Kartı Oluşturuluyor:', JSON.stringify(expenseCard, null, 2));
      const response = await axiosInstance.post<ExpenseCardResponseDto>(API_URL, expenseCard);
      console.log('✅ Gider Kartı Oluşturuldu:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error creating expense card:', error);
      if (error && typeof error === 'object' && 'response' in error) {
        console.error('Backend Error Response:', (error as any).response?.data);
      }
      throw error;
    }
  },

  // Mevcut bir masraf kartını günceller.
  updateExpenseCard: async (expenseId: string, expenseCard: ExpenseCardRequestDto): Promise<ExpenseCardResponseDto> => {
    try {
      const response = await axiosInstance.put<ExpenseCardResponseDto>(`${API_URL}/${expenseId}`, expenseCard);
      return response.data;
    } catch (error) {
      console.error(`Error updating expense card with ID ${expenseId}:`, error);
      throw error;
    }
  },

  // Belirli bir masraf kartını siler.
  deleteExpenseCard: async (expenseId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${expenseId}`);
    } catch (error) {
      console.error(`Error deleting expense card with ID ${expenseId}:`, error);
      throw error;
    }
  },
};


