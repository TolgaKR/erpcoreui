import axiosInstance from '../config/axiosConfig';
import { CostReportDto } from '../types/costReport';
import { AccountMovementDto, AccountBalanceDto } from '../types/accountMovement';
import { ServiceReportDto } from '../types/serviceReport';
import { StockQuantityReportDto } from '../types/stockQuantityReport';
import { SalesReportDto } from '../types/salesReport';
import { PurchaseReportDto } from '../types/purchaseReport';
import { CashFlowReportDto } from '../types/cashFlowReport';
import { ReceivablesReportDto } from '../types/receivablesReport';
import { PayablesReportDto } from '../types/payablesReport';
import { ProfitLossReportDto } from '../types/profitLossReport';

export const ReportService = {
  /**
   * GET /api/v1/reports/account-statement/{accountId}
   * Cari Durum Raporu (Ekstre): Bir carinin tüm hareket dökümünü getirir.
   * 
   * @param accountId - Cari ID
   */
  getAccountStatement: async (accountId: string): Promise<AccountMovementDto[]> => {
    try {
      const response = await axiosInstance.get<AccountMovementDto[]>(
        `/v1/reports/account-statement/${accountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching account statement for account ${accountId}:`, error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/account-balance/{accountId}
   * Cari Durum Raporu (Bakiye): SQL prosedürünü çağırarak bir carinin net bakiyesini hesaplar.
   * 
   * @param accountId - Cari ID
   */
  getAccountBalance: async (accountId: string): Promise<AccountBalanceDto> => {
    try {
      const response = await axiosInstance.get<AccountBalanceDto>(
        `/v1/reports/account-balance/${accountId}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching account balance for account ${accountId}:`, error);
      throw error;
    }
  },
  /**
   * GET /api/v1/reports/cost
   * Masraf Durum Raporu: SQL prosedürünü çağırır (Kasa/Banka + Fatura masraflarını birleştirir).
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getCostReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<CostReportDto[]> => {
    try {
      const response = await axiosInstance.get<CostReportDto[]>(
        '/v1/reports/cost',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching cost report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/service
   * Hizmet Durum Raporu: SQL prosedürünü çağırır.
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getServiceReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<ServiceReportDto[]> => {
    try {
      const response = await axiosInstance.get<ServiceReportDto[]>(
        '/v1/reports/service',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching service report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/stock-status
   * Miktarsal Stok Durum Raporu: SQL prosedürünü çağırır.
   * 
   * @param companyId - Şirket ID
   */
  getStockQuantityReport: async (
    companyId: string
  ): Promise<StockQuantityReportDto[]> => {
    try {
      console.log('📞 Fetching stock quantity report for companyId:', companyId);
      const response = await axiosInstance.get<StockQuantityReportDto[]>(
        '/v1/reports/stock-status',
        {
          params: {
            companyId
          }
        }
      );
      console.log('📥 Raw response from backend:', response.data);
      console.log('📥 Response type:', typeof response.data);
      console.log('📥 Response length:', Array.isArray(response.data) ? response.data.length : 'Not an array');
      if (Array.isArray(response.data) && response.data.length > 0) {
        console.log('📥 First item structure:', response.data[0]);
        console.log('📥 First item keys:', Object.keys(response.data[0]));
      }
      return response.data;
    } catch (error) {
      console.error('Error fetching stock quantity report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/sales
   * Satış Raporu (Adet ve Tutar): SQL prosedürünü çağırır.
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getSalesReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<SalesReportDto[]> => {
    try {
      const response = await axiosInstance.get<SalesReportDto[]>(
        '/v1/reports/sales',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching sales report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/purchase
   * Alış Raporu (Adet ve Tutar): SQL prosedürünü çağırır.
   *
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getPurchaseReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<PurchaseReportDto[]> => {
    try {
      const response = await axiosInstance.get<PurchaseReportDto[]>(
        '/v1/reports/purchase',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching purchase report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/cash-flow
   * Nakit Akış Raporu: SQL prosedürünü çağırır (Kasa ve Banka giriş/çıkışlarını listeler).
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getCashFlowReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<CashFlowReportDto[]> => {
    try {
      const response = await axiosInstance.get<CashFlowReportDto[]>(
        '/v1/reports/cash-flow',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching cash flow report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/receivables
   * Alacak Raporu: SQL prosedürünü çağırır (Müşteri alacaklarını listeler).
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getReceivablesReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<ReceivablesReportDto[]> => {
    try {
      const response = await axiosInstance.get<ReceivablesReportDto[]>(
        '/v1/reports/receivables',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching receivables report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/payables
   * Borç Raporu: SQL prosedürünü çağırır (Tedarikçi borçlarını listeler).
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getPayablesReport: async (
    companyId: string,
    startDate: string,
    endDate: string
    
  ): Promise<PayablesReportDto[]> => {
    try {
      const response = await axiosInstance.get<PayablesReportDto[]>(
        '/v1/reports/payables',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching payables report:', error);
      throw error;
    }
  },

  /**
   * GET /api/v1/reports/profit-loss
   * Kar/Zarar Raporu: SQL prosedürünü çağırır (Gelir ve gider kategorilerini karşılaştırır).
   * 
   * @param companyId - Şirket ID
   * @param startDate - Başlangıç tarihi (ISO 8601 format: 2025-11-10T00:00:00)
   * @param endDate - Bitiş tarihi (ISO 8601 format: 2025-11-10T23:59:59)
   */
  getProfitLossReport: async (
    companyId: string,
    startDate: string,
    endDate: string
  ): Promise<ProfitLossReportDto[]> => {
    try {
      const response = await axiosInstance.get<ProfitLossReportDto[]>(
        '/v1/reports/profit-loss',
        {
          params: {
            companyId,
            startDate,
            endDate
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching profit-loss report:', error);
      throw error;
    }
  },
};

