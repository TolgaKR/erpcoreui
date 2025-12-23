import { apiRequest } from './api';
import { StockPriceDefRequestDto, StockPriceDefResponseDto } from '../types/stockPriceDef.ts';
import { StockPriceListResponseDto } from '../types/stockPriceList.ts';

const API_URL = '/v1/stock/price-definitions';

// Yeni bir fiyat tanımı oluşturur. (POST /api/v1/stock-price-defs)
export const createStockPriceDef = (request: StockPriceDefRequestDto) => {
  return apiRequest<StockPriceDefResponseDto>(API_URL, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// ID'ye göre bir fiyat tanımını getirir. (GET /api/v1/stock-price-defs/{id})
export const getStockPriceDefById = (id: string) => {
  return apiRequest<StockPriceDefResponseDto>(`${API_URL}/${id}`);
};

// Mevcut bir fiyat tanımını günceller. (PUT /api/v1/stock-price-defs/{id})
export const updateStockPriceDef = (id: string, request: StockPriceDefRequestDto) => {
  return apiRequest<StockPriceDefResponseDto>(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Bir fiyat tanımının aktiflik durumunu günceller. (PUT /api/v1/stock-price-defs/{id}/status)
export const updateStockPriceDefStatus = (id: string, isActive: boolean) => {
  return apiRequest<StockPriceDefResponseDto>(`${API_URL}/${id}/status?isActive=${isActive}`, {
    method: 'PUT',
  });
};

// Bir fiyat tanımını siler. (DELETE /api/v1/stock-price-defs/{id})
export const deleteStockPriceDef = (id: string) => {
  return apiRequest(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
};

/**
 * Tüm fiyat listelerini ve ilgili fiyat tanımlarını listeler.
 * GET /api/stock/price-definitions/lists
 * @returns Tüm fiyat listelerinin ve fiyat tanımlarının yanıt verileri dizisi.
 */
export const getStockPriceDefinitionLists = () => {
  return apiRequest<StockPriceListResponseDto[]>(`${API_URL}/lists`);
};

/**
 * ID'ye göre bir fiyat listesini ve ilgili fiyat tanımlarını getirir.
 * GET /api/stock/price-definitions/lists/{id}
 * @param id Fiyat listesi ID'si.
 * @returns Fiyat listesinin ve fiyat tanımlarının yanıt verileri.
 */
export const getStockPriceDefinitionListById = (id: string) => {
  return apiRequest<StockPriceListResponseDto>(`${API_URL}/lists/${id}`);
};

/**
 * Şirket ID'sine göre fiyat listelerini ve ilgili fiyat tanımlarını listeler.
 * GET /api/stock/price-definitions/lists/by-company/{companyId}
 * @param companyId Şirket ID'si.
 * @returns Şirkete ait fiyat listelerinin ve fiyat tanımlarının yanıt verileri dizisi.
 */
export const getStockPriceDefinitionListsByCompanyId = (companyId: string) => {
  return apiRequest<StockPriceListResponseDto[]>(`${API_URL}/lists/by-company/${companyId}`);
};

/**
 * Stok kartı ve fiyat listesi ID'lerine göre ilgili tüm fiyat tanımlarını getirir.
 * GET /api/stock/price-definitions/by-stock-and-pricelist?stockCardId={stockCardId}&priceListId={priceListId}
 * @param stockCardId Stok kartı ID'si.
 * @param priceListId Fiyat listesi ID'si.
 * @returns Stok kartı ve fiyat listesine ait fiyat tanımlarının yanıt verileri dizisi.
 */
export const getStockPriceDefsByStockCardAndPriceList = (stockCardId: string, priceListId: string) => {
  return apiRequest<StockPriceDefResponseDto[]>(`${API_URL}/by-stock-and-pricelist?stockCardId=${stockCardId}&priceListId=${priceListId}`);
};

/**
 * Şirket ID'sine göre fiyat tanımlarını listeler.
 * GET /api/stock/price-definitions/by-company/{companyId}
 * @param companyId Şirket ID'si.
 * @returns Şirkete ait fiyat tanımlarının yanıt verileri dizisi.
 */
export const getStockPriceDefsByCompanyId = (companyId: string) => {
  return apiRequest<StockPriceDefResponseDto[]>(`${API_URL}/by-company/${companyId}`);
};






