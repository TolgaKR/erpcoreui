import api from '../config/axiosConfig';
import { ServicePriceDefRequestDto, ServicePriceDefResponseDto } from '../types/servicePrice';

interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
  status?: number;
}

export const ServicePriceDefService = {
  async createServicePriceDef(request: ServicePriceDefRequestDto, companyId: string, userId: string): Promise<ApiResponse<ServicePriceDefResponseDto>> {
    try {
      const response = await api.post<ServicePriceDefResponseDto>(
        '/v1/service-price-definitions',
        request,
        { headers: { companyId, userId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Hizmet fiyat tanımı oluşturulurken hata oluştu.', status: error.response?.status };
    }
  },

  async updateServicePriceDef(id: string, request: ServicePriceDefRequestDto, companyId: string, userId: string): Promise<ApiResponse<ServicePriceDefResponseDto>> {
    try {
      const response = await api.put<ServicePriceDefResponseDto>(
        `/v1/service-price-definitions/${id}`,
        request,
        { headers: { companyId, userId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Hizmet fiyat tanımı güncellenirken hata oluştu.', status: error.response?.status };
    }
  },

  async deleteServicePriceDef(id: string, companyId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(
        `/v1/service-price-definitions/${id}`,
        { headers: { companyId, userId } }
      );
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Hizmet fiyat tanımı silinirken hata oluştu.', status: error.response?.status };
    }
  },

  async getServicePriceDefById(id: string): Promise<ApiResponse<ServicePriceDefResponseDto>> {
    try {
      const response = await api.get<ServicePriceDefResponseDto>(`/v1/service-price-definitions/${id}`);
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Hizmet fiyat tanımı getirilirken hata oluştu.', status: error.response?.status };
    }
  },

  async getServicePriceDefsByServiceCardId(serviceCardId: string): Promise<ApiResponse<ServicePriceDefResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceDefResponseDto[]>(`/v1/service-price-definitions/by-service-card/${serviceCardId}`);
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Hizmet kartına göre fiyat tanımları getirilirken hata oluştu.', status: error.response?.status };
    }
  },

  async getServicePriceDefsByPriceListId(priceListId: string): Promise<ApiResponse<ServicePriceDefResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceDefResponseDto[]>(`/v1/service-price-definitions/by-price-list/${priceListId}`);
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listesine göre fiyat tanımları getirilirken hata oluştu.', status: error.response?.status };
    }
  },

  async getServicePriceDefsByCurrencyId(currencyId: string): Promise<ApiResponse<ServicePriceDefResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceDefResponseDto[]>(`/v1/service-price-definitions/by-currency/${currencyId}`);
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Para birimine göre fiyat tanımları getirilirken hata oluştu.', status: error.response?.status };
    }
  },

  async getServicePriceDefsByCompanyId(companyId: string): Promise<ApiResponse<ServicePriceDefResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceDefResponseDto[]>(
        '/v1/service-price-definitions',
        { headers: { companyId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || "Şirket ID'sine göre fiyat tanımları getirilirken hata oluştu.", status: error.response?.status };
    }
  },

  async getServicePriceDefsByCompanyIdAndBranchId(companyId: string, branchId: string): Promise<ApiResponse<ServicePriceDefResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceDefResponseDto[]>(
        '/v1/service-price-definitions/by-branch',
        { params: { branchId }, headers: { companyId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || "Şirket ve şube ID'sine göre fiyat tanımları getirilirken hata oluştu.", status: error.response?.status };
    }
  },
};
