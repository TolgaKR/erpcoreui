import axiosInstance from '../config/axiosConfig';
import { AccountMovementDto, AccountBalanceDto } from '../types/accountMovement';

export const AccountMovementService = {
  /**
   * GET /api/v1/account-movements/statement/{accountId}
   * Bir carinin tüm hareketlerini (ekstresini) tarihe göre sıralı getirir.
   */
  getAccountStatement: async (accountId: string): Promise<AccountMovementDto[]> => {
    try {
      const response = await axiosInstance.get<AccountMovementDto[]>(
        `/v1/account-movements/statement/${accountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching account statement for account ${accountId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/account-movements/balance/{accountId}
   * Bir carinin anlık bakiyesini hesaplar (Borç Toplamı - Alacak Toplamı).
   */
  getAccountBalance: async (accountId: string): Promise<AccountBalanceDto> => {
    try {
      const response = await axiosInstance.get<AccountBalanceDto>(
        `/v1/account-movements/balance/${accountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching account balance for account ${accountId}:`, error);
      throw error;
    }
  },
};


































