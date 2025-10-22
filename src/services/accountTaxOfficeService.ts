import axios from 'axios';
import { AccountTaxOfficeResponseDto } from '../types/accountTaxOffice';

const API_URL = 'http://localhost:8082/api/accounttaxoffice';

export const AccountTaxOfficeService = {
  getAllAccountTaxOffices: async (companyId: string, branchId: string): Promise<AccountTaxOfficeResponseDto[]> => {
    try {
      const response = await axios.get<AccountTaxOfficeResponseDto[]>(`${API_URL}/${companyId}/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching account tax offices:', error);
      throw error;
    }
  },
};






