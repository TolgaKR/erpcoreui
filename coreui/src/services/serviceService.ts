import { apiRequestWithHeaders } from './api';
import { ServicePriceListRequest, ServicePriceListResponse, ServicePriceDefRequest, ServicePriceDefResponse } from '../types/service';

const API_URL = '/api/v1/service-cards';
const SERVICE_PRICE_LIST_API_URL = '/api/v1/service-price-lists';

export interface ServiceCardResponse {
  serviceId: string;
  serviceCode: string;
  serviceName: string;
  unitId: string;
  unitName: string;
  taxRate: number;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
}

export interface ServiceCardRequest {
  serviceId?: string; // PUT için gerekli olabilir ama POST için değil
  serviceCode: string;
  serviceName: string;
  unitId: string;
  taxRate: number;
  isActive: boolean;
  companyId: string;
  branchId: string;
}

// Service Price List Operations
export const getAllServicePriceLists = (companyId?: string) => {
  const url = companyId ? `${SERVICE_PRICE_LIST_API_URL}?companyId=${companyId}` : SERVICE_PRICE_LIST_API_URL;
  return apiRequestWithHeaders<ServicePriceListResponse[]>(url);
};

export const getServicePriceListById = (id: string) => {
  return apiRequestWithHeaders<ServicePriceListResponse>(`${SERVICE_PRICE_LIST_API_URL}/${id}`);
};

export const createServicePriceList = (request: ServicePriceListRequest) => {
  return apiRequestWithHeaders<ServicePriceListResponse>(SERVICE_PRICE_LIST_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
};

export const updateServicePriceList = (id: string, request: ServicePriceListRequest) => {
  return apiRequestWithHeaders<ServicePriceListResponse>(`${SERVICE_PRICE_LIST_API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
};

export const deleteServicePriceList = (id: string) => {
  return apiRequestWithHeaders(`${SERVICE_PRICE_LIST_API_URL}/${id}`, {
    method: 'DELETE',
  });
};












































































