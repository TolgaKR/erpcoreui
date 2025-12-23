import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, Edit } from 'lucide-react';
import { ServiceCardRequest, ServiceCardResponse, ServicePriceListResponse, ServicePriceDefRequest } from '../../services/serviceService';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { generateUniqueId } from '../../utils/generateUniqueId'; // Assuming a utility to generate IDs

interface ServiceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: ServiceCardRequest) => void;
  initialData: ServiceCardResponse | null;
  loading: boolean;
  errors: { [key: string]: string };
  units: UnitResponseDto[];
  taxes: TaxResponseDto[];
  servicePriceLists: ServicePriceListResponse[];
}

const ServiceModal: React.FC<ServiceModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  units,
  taxes,
  servicePriceLists,
}) => {
  const [formData, setFormData] = useState<ServiceCardRequest>(initialData || {
    serviceCode: '',
    serviceName: '',
    unitId: '',
    taxRate: 0,
    isActive: true,
    companyId: '',
    branchId: '',
  });
  const [priceDefinitions, setPriceDefinitions] = useState<ServicePriceDefRequest[]>([]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        serviceId: initialData.serviceId,
        serviceCode: initialData.serviceCode,
        serviceName: initialData.serviceName,
        unitId: initialData.unitId,
        taxRate: initialData.taxRate,
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId,
      });
      // Assuming initialData might also contain price definitions, though not in ServiceCardResponse
      // For now, we'll keep it empty or load from a separate prop if available
      setPriceDefinitions([]); // Reset for now
    } else {
      setFormData({
        serviceCode: '',
        serviceName: '',
        unitId: units.length > 0 ? units[0].unitId : '',
        taxRate: taxes.length > 0 ? taxes[0].taxRate : 0,
        isActive: true,
        companyId: '',
        branchId: '',
      });
      setPriceDefinitions([]);
    }
  }, [initialData, units, taxes]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handlePriceDefChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPriceDefinitions(prev => prev.map((def, i) => i === index ? { ...def, [name]: value } : def));
  };

  const addPriceDef = () => {
    setPriceDefinitions(prev => [...prev, {
      priceDefId: generateUniqueId(),
      serviceCardId: formData.serviceId || '', // Will be updated on save
      priceListId: servicePriceLists.length > 0 ? servicePriceLists[0].servicePriceListId : '',
      unitId: formData.unitId,
      currencyId: 'TL', // Default currency, can be changed
      price: 0,
      order: prev.length + 1,
      isActive: true,
    }]);
  };

  const removePriceDef = (id: string) => {
    setPriceDefinitions(prev => prev.filter(def => def.priceDefId !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // You might want to merge priceDefinitions into formData before submitting if your backend expects it
    // For this example, we're submitting ServiceCardRequest, so priceDefinitions would be handled separately or added to a different API call
    onSubmit(formData);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            {initialData ? 'Hizmet Kartını Düzenle' : 'Yeni Hizmet Kartı Ekle'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hizmet Kodu</label>
              <input
                type="text"
                name="serviceCode"
                value={formData.serviceCode}
                onChange={handleChange}
                className="w-full border-gray-300 rounded-md shadow-sm text-sm p-2"
              />
              {errors.serviceCode && <p className="text-red-500 text-xs mt-1">{errors.serviceCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hizmet Adı</label>
              <input
                type="text"
                name="serviceName"
                value={formData.serviceName}
                onChange={handleChange}
                className="w-full border-gray-300 rounded-md shadow-sm text-sm p-2"
              />
              {errors.serviceName && <p className="text-red-500 text-xs mt-1">{errors.serviceName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Birim</label>
              <select
                name="unitId"
                value={formData.unitId}
                onChange={handleChange}
                className="w-full border-gray-300 rounded-md shadow-sm text-sm p-2"
              >
                {units.map(unit => (
                  <option key={unit.unitId} value={unit.unitId}>{unit.unitName}</option>
                ))}
              </select>
              {errors.unitId && <p className="text-red-500 text-xs mt-1">{errors.unitId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">KDV Oranı</label>
              <select
                name="taxRate"
                value={formData.taxRate}
                onChange={handleChange}
                className="w-full border-gray-300 rounded-md shadow-sm text-sm p-2"
              >
                {taxes.map(tax => (
                  <option key={tax.taxId} value={tax.taxRate}>{tax.taxRate === 0 ? 'KDV Muaf' : `%${tax.taxRate}`}</option>
                ))}
              </select>
              {errors.taxRate && <p className="text-red-500 text-xs mt-1">{errors.taxRate}</p>}
            </div>
            <div className="col-span-2">
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="form-checkbox h-4 w-4 text-slate-600 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Aktif</span>
              </label>
            </div>
          </div>

          <h3 className="text-lg font-semibold text-gray-800 mb-3">Fiyat Tanımları</h3>
          <div className="space-y-3 mb-4">
            {priceDefinitions.map((def, index) => (
              <div key={def.priceDefId} className="grid grid-cols-1 md:grid-cols-4 gap-3 border p-3 rounded-md bg-gray-50">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-0.5">Fiyat Listesi</label>
                  <select
                    name="priceListId"
                    value={def.priceListId}
                    onChange={(e) => handlePriceDefChange(index, e)}
                    className="w-full border-gray-300 rounded-md shadow-sm text-xs p-1.5"
                  >
                    {servicePriceLists.map(pl => (
                      <option key={pl.servicePriceListId} value={pl.servicePriceListId}>{pl.priceListName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-0.5">Birim</label>
                  <select
                    name="unitId"
                    value={def.unitId}
                    onChange={(e) => handlePriceDefChange(index, e)}
                    className="w-full border-gray-300 rounded-md shadow-sm text-xs p-1.5"
                  >
                    {units.map(unit => (
                      <option key={unit.unitId} value={unit.unitId}>{unit.unitName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-0.5">Para Birimi</label>
                  <input
                    type="text"
                    name="currencyId"
                    value={def.currencyId}
                    onChange={(e) => handlePriceDefChange(index, e)}
                    className="w-full border-gray-300 rounded-md shadow-sm text-xs p-1.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-0.5">Fiyat</label>
                  <input
                    type="number"
                    name="price"
                    value={def.price}
                    onChange={(e) => handlePriceDefChange(index, e)}
                    className="w-full border-gray-300 rounded-md shadow-sm text-xs p-1.5"
                  />
                </div>
                <div className="col-span-4 flex justify-end">
                  <button type="button" onClick={() => removePriceDef(def.priceDefId || '')} className="text-red-500 hover:text-red-700 text-xs">
                    <Trash2 className="w-3 h-3 mr-1 inline" /> Tanımı Sil
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={addPriceDef} className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 mb-4">
            <Plus className="w-3 h-3 mr-1" /> Fiyat Tanımı Ekle
          </button>

          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceModal;












































































