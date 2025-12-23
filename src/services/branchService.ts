import { apiRequestWithHeaders } from './api';
import { BranchRequestDto, BranchResponseDto } from '../types/branch.ts';

const API_URL = '/v1/branches';

// Yeni bir şube oluşturur. (POST /api/branches)
export const createBranch = (request: BranchRequestDto) => {
  return apiRequestWithHeaders<BranchResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Tüm şubeleri listeler. (GET /api/branches)
export const getAllBranches = () => {
  return apiRequestWithHeaders<BranchResponseDto[]>(API_URL);
};

// ID'ye göre bir şubeyi getirir. (GET /api/branches/{id})
export const getBranchById = (id: string) => {
  return apiRequestWithHeaders<BranchResponseDto>(`${API_URL}/${id}`);
};

// Koda göre bir şubeyi getirir. (GET /api/branches/code/{code})
export const getBranchByCode = (code: string) => {
  return apiRequestWithHeaders<BranchResponseDto>(`${API_URL}/code/${code}`);
};

// Belirli bir ana şubeye ait alt şubeleri listeler. (GET /api/branches/by-parent/{parentBranchId})
export const getBranchesByParentId = (parentBranchId: string) => {
  return apiRequestWithHeaders<BranchResponseDto[]>(`${API_URL}/by-parent/${parentBranchId}`);
};

// Belirli bir şirkete ait tüm şubeleri listeler. (GET /api/branches/by-company/{companyId})
export const getBranchesByCompanyId = (companyId: string) => {
  return apiRequestWithHeaders<BranchResponseDto[]>(`${API_URL}/by-company/${companyId}`);
};

// Mevcut bir şubeyi günceller. (PUT /api/branches/{id})
export const updateBranch = (id: string, request: BranchRequestDto) => {
  return apiRequestWithHeaders<BranchResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir şubenin aktiflik durumunu günceller. (PATCH /api/branches/{id}/status)
export const updateBranchStatus = (id: string, isActive: boolean) => {
  return apiRequestWithHeaders<BranchResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PATCH',
  });
};

// Bir şubeyi siler. (DELETE /api/branches/{id})
export const deleteBranch = (id: string) => {
  return apiRequestWithHeaders(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};






