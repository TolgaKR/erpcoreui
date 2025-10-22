import axiosInstance from '../config/axiosConfig';
import { AccountAddressRequestDto, AccountAddressResponseDto } from '../types/accountAddress';

export const AccountAddressService = {
  // Create a new account address
  createAccountAddress: async (request: AccountAddressRequestDto): Promise<AccountAddressResponseDto> => {
    const response = await axiosInstance.post<AccountAddressResponseDto>('/api/account-addresses', request);
    return response.data;
  },

  // Get account address by ID
  getAccountAddressById: async (id: string): Promise<AccountAddressResponseDto> => {
    const response = await axiosInstance.get<AccountAddressResponseDto>(`/api/account-addresses/${id}`);
    return response.data;
  },

  // Get all addresses for a specific account
  getAccountAddressesByAccountId: async (accountId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/account/${accountId}`);
    return response.data;
  },

  // Get active addresses for a specific account
  getActiveAccountAddressesByAccountId: async (accountId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/account/${accountId}/active`);
    return response.data;
  },

  // Get addresses for a specific account ordered by order field
  getAccountAddressesByAccountIdOrdered: async (accountId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/account/${accountId}/ordered`);
    return response.data;
  },

  // Get all addresses for a company
  getAccountAddressesByCompanyId: async (companyId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/company/${companyId}`);
    return response.data;
  },

  // Get active addresses for a company
  getActiveAccountAddressesByCompanyId: async (companyId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/company/${companyId}/active`);
    return response.data;
  },

  // Get all addresses for a branch
  getAccountAddressesByBranchId: async (branchId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/branch/${branchId}`);
    return response.data;
  },

  // Get active addresses for a branch
  getActiveAccountAddressesByBranchId: async (branchId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/branch/${branchId}/active`);
    return response.data;
  },

  // Get addresses by company and branch
  getAccountAddressesByCompanyIdAndBranchId: async (companyId: string, branchId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/company/${companyId}/branch/${branchId}`);
    return response.data;
  },

  // Get active addresses by company and branch
  getActiveAccountAddressesByCompanyIdAndBranchId: async (companyId: string, branchId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/company/${companyId}/branch/${branchId}/active`);
    return response.data;
  },

  // Get addresses by country
  getAccountAddressesByCountryId: async (countryId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/country/${countryId}`);
    return response.data;
  },

  // Get addresses by city
  getAccountAddressesByCityId: async (cityId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/city/${cityId}`);
    return response.data;
  },

  // Get addresses by town
  getAccountAddressesByTownId: async (townId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/town/${townId}`);
    return response.data;
  },

  // Search addresses by address text
  searchAccountAddressesByAddress: async (address: string, companyId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/search/by-address`, {
      params: { address, companyId }
    });
    return response.data;
  },

  // Search addresses by post code
  searchAccountAddressesByPostCode: async (postCode: string, companyId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/search/by-postcode`, {
      params: { postCode, companyId }
    });
    return response.data;
  },

  // Search addresses by e-invoice
  searchAccountAddressesByEinvoice: async (einvoice: string, companyId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/search/by-einvoice`, {
      params: { einvoice, companyId }
    });
    return response.data;
  },

  // Search addresses by e-dispatch
  searchAccountAddressesByEdispatch: async (edispatch: string, companyId: string): Promise<AccountAddressResponseDto[]> => {
    const response = await axiosInstance.get<AccountAddressResponseDto[]>(`/api/account-addresses/search/by-edispatch`, {
      params: { edispatch, companyId }
    });
    return response.data;
  },

  // Update account address
  updateAccountAddress: async (id: string, request: AccountAddressRequestDto): Promise<AccountAddressResponseDto> => {
    const response = await axiosInstance.put<AccountAddressResponseDto>(`/api/account-addresses/${id}`, request);
    return response.data;
  },

  // Delete account address
  deleteAccountAddress: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/api/account-addresses/${id}`);
  },

  // Count addresses by account ID
  countByAccountId: async (accountId: string): Promise<number> => {
    const response = await axiosInstance.get<number>(`/api/account-addresses/account/${accountId}/count`);
    return response.data;
  },

  // Count active addresses by account ID
  countActiveByAccountId: async (accountId: string): Promise<number> => {
    const response = await axiosInstance.get<number>(`/api/account-addresses/account/${accountId}/count/active`);
      return response.data;
  },

  // Count active addresses by company ID
  countActiveByCompanyId: async (companyId: string): Promise<number> => {
    const response = await axiosInstance.get<number>(`/api/account-addresses/company/${companyId}/count/active`);
      return response.data;
  },

  // Count addresses by city ID
  countByCityId: async (cityId: string): Promise<number> => {
    const response = await axiosInstance.get<number>(`/api/account-addresses/city/${cityId}/count`);
      return response.data;
  },

  // Get next order number for account
  getNextOrderForAccount: async (accountId: string): Promise<number> => {
    const response = await axiosInstance.get<number>(`/api/account-addresses/account/${accountId}/next-order`);
      return response.data;
  },

  // Legacy method for backward compatibility - get addresses by company, branch and account
  getAllAccountAddressesByCompanyAndBranchAndAccount: async (
    _companyId: string,
    _branchId: string,
    accountId: string
  ): Promise<AccountAddressResponseDto[]> => {
    // Use the new API endpoint
    return AccountAddressService.getAccountAddressesByAccountId(accountId);
  },
};






