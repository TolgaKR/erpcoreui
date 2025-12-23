import api from '../config/axiosConfig';
import { ServicePriceListRequestDto, ServicePriceListResponseDto } from '../types/servicePrice';

interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
  status?: number;
}

export const ServicePriceListService = {
  async createServicePriceList(request: ServicePriceListRequestDto, companyId: string, userId: string): Promise<ApiResponse<ServicePriceListResponseDto>> {
    try {
      const response = await api.post<ServicePriceListResponseDto>(
        '/v1/service-price-lists',
        request,
        { headers: { companyId, userId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listesi oluşturulurken hata oluştu.', status: error.response?.status };
    }
  },

  async updateServicePriceList(id: string, request: ServicePriceListRequestDto, companyId: string, userId: string): Promise<ApiResponse<ServicePriceListResponseDto>> {
    try {
      const response = await api.put<ServicePriceListResponseDto>(
        `/v1/service-price-lists/${id}`,
        request,
        { headers: { companyId, userId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listesi güncellenirken hata oluştu.', status: error.response?.status };
    }
  },

  async deleteServicePriceList(id: string, companyId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(
        `/v1/service-price-lists/${id}`,
        { headers: { companyId, userId } }
      );
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listesi silinirken hata oluştu.', status: error.response?.status };
    }
  },

  async getServicePriceListById(id: string): Promise<ApiResponse<ServicePriceListResponseDto>> {
    try {
      const response = await api.get<ServicePriceListResponseDto>(`/v1/service-price-lists/${id}`);
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listesi getirilirken hata oluştu.', status: error.response?.status };
    }
  },

  async getAllServicePriceLists(companyId: string): Promise<ApiResponse<ServicePriceListResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceListResponseDto[]>(
        '/v1/service-price-lists',
        { headers: { companyId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listeleri yüklenirken hata oluştu.', status: error.response?.status };
    }
  },

  async getActiveServicePriceLists(companyId: string): Promise<ApiResponse<ServicePriceListResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceListResponseDto[]>(
        '/v1/service-price-lists/active',
        { headers: { companyId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Aktif fiyat listeleri yüklenirken hata oluştu.', status: error.response?.status };
    }
  },

  async searchServicePriceListsByName(priceListName: string, companyId: string): Promise<ApiResponse<ServicePriceListResponseDto[]>> {
    try {
      const response = await api.get<ServicePriceListResponseDto[]>(
        '/v1/service-price-lists/search',
        { params: { priceListName }, headers: { companyId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listeleri aranırken hata oluştu.', status: error.response?.status };
    }
  },

  async existsByPriceListCode(priceListCode: string, companyId: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await api.get<boolean>(
        `/v1/service-price-lists/exists/${priceListCode}`,
        { headers: { companyId } }
      );
      return { ok: true, data: response.data };
    } catch (error: any) {
      return { ok: false, message: error.response?.data?.message || 'Fiyat listesi kodu kontrol edilirken hata oluştu.', status: error.response?.status };
    }
  },
};

