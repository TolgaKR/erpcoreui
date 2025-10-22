import { apiRequestWithHeaders } from './api';
import type { ServicePriceDefRequest, ServicePriceDefResponse } from '../types/service';

const API_URL = '/v1/service-price-definitions';

export const createServicePriceDef = (request: ServicePriceDefRequest, companyId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse>(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', companyId },
    body: JSON.stringify(request),
  });
};

export const getAllServicePriceDefs = (companyId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(API_URL, {
    headers: { companyId },
  });
};

export const getActiveServicePriceDefs = (companyId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(`${API_URL}/active`, {
    headers: { companyId },
  });
};

export const getServicePriceDefsByServiceCardId = (serviceCardId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(`${API_URL}/by-service-card/${serviceCardId}`);
};

export const getActiveServicePriceDefsByServiceCardId = (serviceCardId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(`${API_URL}/by-service-card/${serviceCardId}/active`);
};

export const getServicePriceDefsByPriceListId = (priceListId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(`${API_URL}/by-price-list/${priceListId}`);
};

export const getServicePriceDefsByCurrencyId = (currencyId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(`${API_URL}/by-currency/${currencyId}`);
};

export const getServicePriceDefsByCompanyIdAndBranchId = (companyId: string, branchId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse[]>(`${API_URL}/by-branch?branchId=${branchId}`, {
    headers: { companyId },
  });
};

export const getServicePriceDefById = (id: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse>(`${API_URL}/${id}`);
};

export const updateServicePriceDef = (id: string, request: ServicePriceDefRequest, companyId: string) => {
  return apiRequestWithHeaders<ServicePriceDefResponse>(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', companyId },
    body: JSON.stringify(request),
  });
};

export const deleteServicePriceDef = (id: string, companyId: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: { companyId },
  });
};
