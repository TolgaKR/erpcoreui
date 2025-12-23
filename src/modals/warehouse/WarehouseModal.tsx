import React from 'react';
import { X, Save, AlertCircle, Warehouse, Hash, MapPin, Building2, Globe } from 'lucide-react';
import { WarehouseResponseDto, WarehouseRequestDto } from '../../types/warehouse';
import { WarehouseTypeResponseDto } from '../../types/warehouseType';
import { AdressCountryResponseDto } from '../../types/adressCountry';
import { AdressCityResponseDto } from '../../types/adressCity';
import { AdressTownResponseDto } from '../../types/adressTown';

interface FormErrors {
  [key: string]: string;
}

interface WarehouseModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: WarehouseRequestDto) => void;
  initialData: WarehouseResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  warehouseTypes: WarehouseTypeResponseDto[];
  countries: AdressCountryResponseDto[];
  cities: AdressCityResponseDto[];
  towns: AdressTownResponseDto[];
  onCountryChange: (countryId: string) => void;
  onCityChange: (cityId: string) => void;
  companyId: string;
  branchId: string;
  branchCode: string;
}

const WarehouseModal: React.FC<WarehouseModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  warehouseTypes,
  countries,
  cities,
  towns,
  onCountryChange,
  onCityChange,
  companyId,
  branchId,
  branchCode,
}) => {
  // Debug logs (geliştirme için)
  if (open) {
    console.log('WarehouseModal opened - countries:', countries.length, 'warehouseTypes:', warehouseTypes.length);
  }

  const [formData, setFormData] = React.useState<WarehouseRequestDto>({
    warehouseCode: '',
    warehouseName: '',
    warehouseAddress: '',
    isActive: true,
    companyId: companyId,
    branchId: branchId,
    branchCode: branchCode,
    warehouseTypeId: undefined,
    warehouseBranchId: undefined,
    warehouseCountryId: undefined,
    warehouseCityId: undefined,
    warehouseTownId: undefined,
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        warehouseCode: initialData.warehouseCode,
        warehouseName: initialData.warehouseName,
        warehouseAddress: initialData.warehouseAddress || '',
        isActive: initialData.isActive,
        companyId: initialData.companyId,
        branchId: initialData.branchId,
        branchCode: branchCode,
        warehouseTypeId: initialData.warehouseTypeId || undefined,
        warehouseBranchId: initialData.warehouseBranchId || undefined,
        warehouseCountryId: initialData.warehouseCountryId || undefined,
        warehouseCityId: initialData.warehouseCityId || undefined,
        warehouseTownId: initialData.warehouseTownId || undefined,
      });
    } else {
      setFormData({
        warehouseCode: '',
        warehouseName: '',
        warehouseAddress: '',
        isActive: true,
        companyId: companyId,
        branchId: branchId,
        branchCode: branchCode,
        warehouseTypeId: undefined,
        warehouseBranchId: undefined,
        warehouseCountryId: undefined,
        warehouseCityId: undefined,
        warehouseTownId: undefined,
      });
    }
  }, [initialData, open, companyId, branchId, branchCode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    // Özel işlemler için
    if (name === 'warehouseCountryId') {
      console.log('Country changed:', value); // Debug
      onCountryChange(value);
      setFormData(prev => ({
        ...prev,
        warehouseCountryId: value || undefined,
        warehouseCityId: undefined,
        warehouseTownId: undefined,
      }));
    } else if (name === 'warehouseCityId') {
      console.log('City changed:', value); // Debug
      onCityChange(value);
      setFormData(prev => ({
        ...prev,
        warehouseCityId: value || undefined,
        warehouseTownId: undefined,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : (value === '' ? undefined : value)
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // UUID generate et (geçici çözüm - normalde backend yapmalı)
    const generateUUID = () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    };
    
    // Boş string'leri undefined'a çevir
    const cleanedData: WarehouseRequestDto = {
      ...formData,
      warehouseId: initialData?.warehouseId || generateUUID(), // Yeni ise UUID generate et
      warehouseTypeId: formData.warehouseTypeId || undefined,
      warehouseBranchId: formData.warehouseBranchId || undefined,
      warehouseCountryId: formData.warehouseCountryId || undefined,
      warehouseCityId: formData.warehouseCityId || undefined,
      warehouseTownId: formData.warehouseTownId || undefined,
      warehouseAddress: formData.warehouseAddress?.trim() || undefined,
    };
    
    console.log('📤 Depo kaydediliyor - UUID ile:', cleanedData.warehouseId);
    console.log('📤 Full data:', cleanedData);
    
    onSubmit(cleanedData);
  };

  const handleClose = () => {
    onClose();
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full md:w-[600px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex-shrink-0 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-slate-100">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-600 rounded-lg">
                  <Warehouse className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {initialData ? 'Depo Düzenle' : 'Yeni Depo Ekle'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Depo bilgilerini girin
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Temel Bilgiler */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Warehouse className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Temel Bilgiler</h4>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Depo Kodu */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Depo Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="warehouseCode"
                        value={formData.warehouseCode}
                        onChange={handleChange}
                        placeholder="WH001"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.warehouseCode ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.warehouseCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.warehouseCode}
                      </div>
                    )}
                  </div>

                  {/* Depo Adı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Depo Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Warehouse className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="warehouseName"
                        value={formData.warehouseName}
                        onChange={handleChange}
                        placeholder="Merkez Depo"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.warehouseName ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.warehouseName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.warehouseName}
                      </div>
                    )}
                  </div>
                </div>

                {/* Depo Tipi */}
                <div className="mt-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Depo Tipi (Opsiyonel)
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        name="warehouseTypeId"
                        value={formData.warehouseTypeId || ''}
                        onChange={handleChange}
                        disabled={warehouseTypes.length === 0}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.warehouseTypeId ? 'border-red-300' : 'border-gray-200'
                        } ${warehouseTypes.length === 0 ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                      >
                        <option value="">
                          {warehouseTypes.length === 0 ? 'Depo tipi bulunamadı...' : 'Seçiniz...'}
                        </option>
                        {warehouseTypes.filter(wt => wt.isActive && wt.warehouseTypeId).map(type => (
                          <option key={type.warehouseTypeId} value={type.warehouseTypeId}>
                            {type.typeName}
                          </option>
                        ))}
                      </select>
                    </div>
                    {warehouseTypes.length === 0 && (
                      <div className="flex items-center text-xs text-amber-600 mt-1">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Depo tipi tanımlanmamış. Lütfen önce depo tipi oluşturun.
                      </div>
                    )}
                    {errors.warehouseTypeId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.warehouseTypeId}
                      </div>
                    )}
                  </div>
                </div>

                {/* Durum - Temel Bilgiler içinde */}
                <div className="mt-4 space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Durum <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="isActive"
                    value={formData.isActive ? 'true' : 'false'}
                    onChange={(e) =>
                      setFormData(prev => ({ ...prev, isActive: e.target.value === 'true' }))
                    }
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Pasif depolar sistem içinde kullanılamaz.
                  </p>
                </div>
              </div>

              {/* Adres Bilgileri */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <MapPin className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Adres Bilgileri</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Ülke */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Ülke (Opsiyonel)
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        name="warehouseCountryId"
                        value={formData.warehouseCountryId || ''}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                      >
                        <option value="">Seçiniz...</option>
                        {countries.filter(c => c.countryId).map(country => (
                          <option key={country.countryId} value={country.countryId}>
                            {country.countryName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Şehir */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Şehir (Opsiyonel)
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        name="warehouseCityId"
                        value={formData.warehouseCityId || ''}
                        onChange={handleChange}
                        disabled={!formData.warehouseCountryId}
                        className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors disabled:bg-gray-100"
                      >
                        <option value="">Seçiniz...</option>
                        {cities.filter(c => c.countryId === formData.warehouseCountryId && c.cityId).map(city => (
                          <option key={city.cityId} value={city.cityId}>
                            {city.cityName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  {/* İlçe */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      İlçe (Opsiyonel)
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        name="warehouseTownId"
                        value={formData.warehouseTownId || ''}
                        onChange={handleChange}
                        disabled={!formData.warehouseCityId}
                        className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors disabled:bg-gray-100"
                      >
                        <option value="">Seçiniz...</option>
                        {towns.filter(t => t.cityId === formData.warehouseCityId && t.townId).map(town => (
                          <option key={town.townId} value={town.townId}>
                            {town.townName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  {/* Adres */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Adres (Opsiyonel)
                    </label>
                    <textarea
                      name="warehouseAddress"
                      value={formData.warehouseAddress || ''}
                      onChange={handleChange}
                      placeholder="Detaylı adres bilgisi..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

            </form>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 border-t border-gray-200 bg-gray-50 p-4">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-600 border border-transparent rounded-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WarehouseModal;