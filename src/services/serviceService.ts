import { apiRequestWithHeaders } from './api';
import { ServicePriceDefinitionRequestDto, ServicePriceDefinitionResponseDto } from '../types/service';

const API_URL = '/v1/service-cards';

export interface ServiceCardResponse {
  serviceId: string;
  id?: string; // Alias for serviceId
  serviceCardId?: string; // Alternative ID field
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
  mainGroupId?: string;
  mainGroupName?: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
  servicePriceDefinitions: ServicePriceDefinitionResponseDto[];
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
  mainGroupId?: string;
  servicePriceDefinitions: ServicePriceDefinitionRequestDto[];
}

// ID'ye göre bir hizmet kartını getirir. (GET /api/v1/service-cards/{id})
export const getServiceCardById = (id: string) => {
  return apiRequestWithHeaders<ServiceCardResponse>(`${API_URL}/${id}`);
};

// Bir hizmet kartını günceller. (PUT /api/v1/service-cards/{id})
export const updateServiceCard = (id: string, request: ServiceCardRequest) => {
  return apiRequestWithHeaders<ServiceCardResponse>(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
};

// Bir hizmet kartını siler. (DELETE /api/v1/service-cards/{id})
export const deleteServiceCard = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};

// Tüm hizmet kartlarını listeler. (GET /api/v1/service-cards)
export const getAllServiceCards = (companyId: string) => {
  if (!companyId) {
    throw new Error('Şirket kimliği (companyId) bulunamadı.');
  }
  return apiRequestWithHeaders<ServiceCardResponse[]>(API_URL, {
    headers: { 'companyId': companyId },
  });
};

// Yeni bir hizmet kartı oluşturur. (POST /api/v1/service-cards)
export const createServiceCard = (request: Omit<ServiceCardRequest, 'serviceId'>, companyId: string, branchId: string) => {
  if (!companyId || !branchId) {
    throw new Error('Şirket veya şube kimliği (companyId/branchId) bulunamadı.');
  }
  const fullRequest = { ...request, companyId, branchId };

  return apiRequestWithHeaders<ServiceCardResponse>(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fullRequest),
  });
};

// Şubeye göre hizmet kartlarını listeler. (GET /api/v1/service-cards/by-branch)
export const getServiceCardsByBranch = (companyId: string, branchId: string) => {
  if (!companyId || !branchId) {
    throw new Error('Şirket veya şube kimliği (companyId/branchId) bulunamadı.');
  }
  const url = `${API_URL}/by-branch?branchId=${branchId}`;
  return apiRequestWithHeaders<ServiceCardResponse[]>(url, {
    headers: { 'companyId': companyId },
  });
};

