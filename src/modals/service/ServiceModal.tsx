import React from 'react';
import { X, Save, AlertCircle, Briefcase, Calculator, Plus } from 'lucide-react';
import { ServiceCardResponse, ServiceCardRequest } from '../../services/serviceService';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { ServiceMainGroupResponseDto } from '../../types/serviceMainGroup';
import { ServicePriceDefinitionRequestDto } from '../../types/service';
import { ServicePriceListResponseDto as ServicePriceListDto } from '../../types/servicePrice';
import SearchableSelect from '../../components/form/SearchableSelect';
import { v4 as uuidv4 } from 'uuid';

interface FormErrors {
  [key: string]: string;
}

export interface ServicePrice extends ServicePriceDefinitionRequestDto {
  localId: string; // Used for key management in the UI before saving
}

interface ServiceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: ServiceCardRequest) => void;
  initialData: ServiceCardResponse | null;
  loading: boolean;
  errors: FormErrors;
  units: UnitResponseDto[];
  taxes: TaxResponseDto[];
  serviceMainGroups: ServiceMainGroupResponseDto[];
  servicePriceLists: ServicePriceListDto[];
  companyId: string;
  branchId: string;
}

// Input Field Component - Component dışında tanımlı
const InputField = React.memo(({
  label,
  type = 'text',
  required = false,
  placeholder,
  value,
  onChange,
  error,
  helpText,
  icon
}: {
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  value: string | number;
  onChange: (value: string | number) => void;
  error?: string;
  helpText?: string;
  icon?: React.ReactNode;
}) => (
  <div className="space-y-1">
    <label className="block text-xs font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {icon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <div className="text-gray-400">
            {icon}
          </div>
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => {
          const newValue = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
          onChange(newValue);
        }}
        placeholder={placeholder}
        className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
          error ? 'border-red-300' : 'border-gray-200'
        } ${icon ? 'pl-10' : ''}`}
      />
    </div>
    {error && (
      <div className="flex items-center text-xs text-red-600">
        <AlertCircle className="w-3 h-3 mr-1" />
        {error}
      </div>
    )}
    {helpText && !error && (
      <p className="text-xs text-gray-500">{helpText}</p>
    )}
  </div>
));

const ServiceModal: React.FC<ServiceModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  units,
  taxes,
  serviceMainGroups,
  servicePriceLists,
  companyId,
  branchId
}) => {
  const [formData, setFormData] = React.useState({
    serviceName: '',
    serviceCode: '',
    unitId: '',
    taxRate: 0,
    mainGroupId: '',
    isActive: true,
    companyId: companyId,
    branchId: branchId,
    servicePriceDefinitions: [] as ServicePrice[],
  });

  React.useEffect(() => {
    if (open) {
      console.log('🔄 Hizmet Modal Açıldı');
      console.log('📊 Mevcut Veriler:', {
        units: units.length,
        taxes: taxes.length,
        serviceMainGroups: serviceMainGroups.length,
        servicePriceLists: servicePriceLists.length
      });

      if (initialData) {
        console.log('✏️ Düzenleme Modu - initialData:', initialData);
        setFormData({
          serviceName: initialData.serviceName,
          serviceCode: initialData.serviceCode,
          unitId: initialData.unitId,
          taxRate: initialData.taxRate,
          mainGroupId: initialData.mainGroupId || (serviceMainGroups.length > 0 ? serviceMainGroups[0].mainGroupId : ''),
          isActive: initialData.isActive,
          companyId: companyId,
          branchId: branchId,
          // backend bazı kayıtlarda servicePriceDefinitions null/undefined döndürebiliyor
          servicePriceDefinitions: initialData.servicePriceDefinitions?.map(price => ({ ...price, localId: uuidv4() })) ?? [],
        });
      } else {
        console.log('✨ Yeni Kayıt Modu');
        setFormData({
          serviceName: '',
          serviceCode: '',
          unitId: units.length > 0 ? units[0].unitId : '',
          taxRate: taxes.length > 0 ? taxes[0].taxRate : 18,
          mainGroupId: serviceMainGroups.length > 0 ? serviceMainGroups[0].mainGroupId : '',
          isActive: true,
          companyId: companyId,
          branchId: branchId,
          servicePriceDefinitions: []
        });
        console.log('✅ Varsayılan değerler atandı:', {
          unitId: units.length > 0 ? units[0].unitId : 'YOK',
          taxRate: taxes.length > 0 ? taxes[0].taxRate : 18,
          mainGroupId: serviceMainGroups.length > 0 ? serviceMainGroups[0].mainGroupId : 'YOK'
        });
      }
    }
  }, [open, initialData, units, taxes, serviceMainGroups, servicePriceLists.length, companyId, branchId]);

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  // ESC key handler
  React.useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  // Form submit handler - formData ref kullanarak
  const formDataRef = React.useRef(formData);
  formDataRef.current = formData;

  const validateForm = (data: ServiceCardRequest): FormErrors => {
    const newErrors: FormErrors = {};
    if (!data.serviceName) newErrors.serviceName = 'Hizmet Adı gereklidir.';
    if (!data.serviceCode) newErrors.serviceCode = 'Hizmet Kodu gereklidir.';
    if (!data.unitId) newErrors.unitId = 'Birim gereklidir.';
    if (data.taxRate === null || data.taxRate === undefined) newErrors.taxRate = 'KDV Oranı gereklidir.';
    if (!data.mainGroupId) newErrors.mainGroupId = 'Hizmet Ana Grubu gereklidir.';
    
    data.servicePriceDefinitions.forEach((price, index) => {
      if (!price.servicePrice) newErrors[`servicePriceDefinitions[${index}].servicePrice`] = 'Hizmet Fiyatı gereklidir.';
      if (!price.currency) newErrors[`servicePriceDefinitions[${index}].currency`] = 'Para Birimi gereklidir.';
      if (!price.priceListId) newErrors[`servicePriceDefinitions[${index}].priceListId`] = 'Fiyat Listesi gereklidir.';
    });

    return newErrors;
  };

  const handleSubmit = React.useCallback((e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const newErrors = validateForm(formDataRef.current);
    if (Object.keys(newErrors).length > 0) {
      // Set errors and potentially show a notification
      console.error('Form validation errors:', newErrors);
      // Optionally, set formErrors state here to display in the UI
      // setFormErrors(newErrors); // You might need to adjust FormErrors interface to handle nested errors
      return;
    }
    // Remove localId before submitting
    const submissionData = {
      ...formDataRef.current,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      servicePriceDefinitions: formDataRef.current.servicePriceDefinitions.map(({ localId: _localId, ...rest }) => rest)
    };
    onSubmit(submissionData);
  }, [onSubmit]);

  // Her input için ayrı callback'ler - stable referanslar
  const handleServiceNameChange = React.useCallback((value: string | number) => {
    setFormData(prev => ({ ...prev, serviceName: value as string }));
  }, []);

  const handleServiceCodeChange = React.useCallback((value: string | number) => {
    setFormData(prev => ({ ...prev, serviceCode: value as string }));
  }, []);

  const handleUnitChange = React.useCallback((value: string | number) => {
    setFormData(prev => ({ ...prev, unitId: value as string }));
  }, []);

  const handleTaxRateChange = React.useCallback((value: string | number) => {
    setFormData(prev => ({ ...prev, taxRate: Number(value) }));
  }, []);

  const handleMainGroupChange = React.useCallback((value: string | number) => {
    setFormData(prev => ({ ...prev, mainGroupId: value as string }));
  }, []);

  const handleStatusChange = React.useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, isActive: e.target.value === 'true' }));
  }, []);

  const handleAddPriceDefinition = React.useCallback(() => {
    const defaultPriceListId = servicePriceLists.length > 0 ? servicePriceLists[0].servicePriceListId : '';
    setFormData(prev => ({
      ...prev,
      servicePriceDefinitions: [
        ...prev.servicePriceDefinitions,
        {
          localId: uuidv4(),
          companyId: companyId,
          branchId: branchId,
          serviceId: initialData?.serviceId || '',
          servicePrice: 0,
          currency: 'TL', // Varsayılan para birimi
          priceType: 'LISTE', // backend bekliyorsa boş kalmasın
          priceListId: defaultPriceListId,
        }
      ]
    }));
  }, [companyId, branchId, initialData, servicePriceLists]);

  const handleRemovePriceDefinition = React.useCallback((localId: string) => {
    setFormData(prev => ({
      ...prev,
      servicePriceDefinitions: prev.servicePriceDefinitions.filter(price => price.localId !== localId)
    }));
  }, []);

  const handlePriceDefinitionChange = React.useCallback((localId: string, field: keyof ServicePrice, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      servicePriceDefinitions: prev.servicePriceDefinitions.map(price =>
        price.localId === localId ? { ...price, [field]: value } : price
      )
    }));
  }, []);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-label="Kapat"
      />
      
      {/* Slide Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Briefcase className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Hizmet Kartı Düzenle' : 'Yeni Hizmet Kartı'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Hizmet bilgilerini güncelleyin' : 'Yeni hizmet kartı oluşturun'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
          <form onSubmit={(e) => handleSubmit(e)} className="p-6 space-y-6">
            

            {/* Service Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Briefcase className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Hizmet Bilgileri</h4>
              </div>
              
              {/* Birim Uyarısı */}
              {units.length === 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-red-800">
                      <p className="font-semibold mb-1">Birim Tanımlı Değil!</p>
                      <p>Hizmet kartı oluşturmak için önce birim tanımlamanız gerekiyor. Lütfen "Ayarlar → Birimler" menüsünden birim ekleyin.</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                  label="Hizmet Kodu"
                  required
                  placeholder="WEB001"
                  value={formData.serviceCode}
                  onChange={handleServiceCodeChange}
                  error={errors.serviceCode}
                />
              
              
                <InputField
                  label="Hizmet Adı"
                  required
                  placeholder="Web Tasarım Hizmeti"
                  value={formData.serviceName}
                  onChange={handleServiceNameChange}
                  error={errors.serviceName}
                />
               

                {/* KDV Oranı */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    KDV Oranı <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={taxes.map(tax => ({ value: String(tax.taxRate), label: tax.taxRate === 0 ? 'KDV Muaf (%0)' : `%${tax.taxRate} KDV` }))}
                    value={String(formData.taxRate)}
                    onChange={handleTaxRateChange}
                    placeholder="KDV Oranı Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                    className={`${errors.taxRate ? 'border-red-300' : 'border-gray-200'}`}
                  />
                  {errors.taxRate && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.taxRate}
                    </div>
                  )}
                </div>

                {/* Birim */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Birim <span className="text-red-500">*</span>
                  </label>
                  {units.length === 0 ? (
                    <div className="w-full border border-red-300 bg-red-50 rounded-lg px-3 py-2 text-xs text-red-600">
                      Birim bulunamadı
                    </div>
                  ) : (
                    <SearchableSelect
                      options={units.map(unit => ({ value: unit.unitId, label: unit.unitName }))}
                      value={formData.unitId}
                      onChange={handleUnitChange}
                      placeholder="Birim Seçiniz"
                      helperText="En az 2 harf ile arayabilirsiniz"
                      className={`${errors.unitId ? 'border-red-300' : 'border-gray-200'}`}
                    />
                  )}
                  {errors.unitId && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.unitId}
                    </div>
                  )}
                </div>

                {/* Hizmet Ana Grubu */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Hizmet Ana Grubu <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={serviceMainGroups.map(group => ({ value: group.mainGroupId, label: group.mainGroupName }))}
                    value={formData.mainGroupId}
                    onChange={handleMainGroupChange}
                    placeholder="Hizmet Ana Grubu Seçiniz"
                    helperText="En az 2 harf ile arayabilirsiniz"
                    className={`${errors.mainGroupId ? 'border-red-300' : 'border-gray-200'}`}
                  />
                  {errors.mainGroupId && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.mainGroupId}
                    </div>
                  )}
                </div>

                {/* Durum */}
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Durum <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.isActive.toString()}
                    onChange={handleStatusChange}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                  {errors.isActive && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.isActive}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Service Price Definitions */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <Calculator className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Hizmet Fiyat Tanımları</h4>
                </div>
                <button
                  type="button"
                  onClick={handleAddPriceDefinition}
                  className="inline-flex items-center px-3 py-1.5 bg-gray-600 hover:bg-gray-700 text-white rounded-lg shadow-sm text-xs font-medium transition-colors"
                >
                  <Plus className="-ml-0.5 mr-2 h-4 w-4" />
                  Fiyat Ekle
                </button>
              </div>
              
              {servicePriceLists.length === 0 && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-amber-900">
                      <p className="font-semibold mb-1">Bilgilendirme</p>
                      <p>Henüz fiyat listesi bulunamadı. Önce “Hizmet Fiyat Tanımlama” ekranından fiyat listesi oluştur.</p>
                    </div>
                  </div>
                </div>
              )}
              
              {formData.servicePriceDefinitions.length === 0 && (
                <p className="text-sm text-gray-500">Henüz fiyat tanımı eklenmedi.</p>
              )}
              <div className="space-y-4">
                {formData.servicePriceDefinitions.map((price, index) => (
                  <div key={price.localId} className="border border-gray-200 rounded-lg p-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemovePriceDefinition(price.localId)}
                      className="absolute top-2 right-2 text-gray-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-xs font-medium text-gray-700 mb-3">Fiyat Tanımı #{index + 1}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-gray-700">
                          Fiyat Listesi <span className="text-red-500">*</span>
                        </label>
                        <SearchableSelect
                          options={servicePriceLists.map(pl => ({ value: pl.servicePriceListId, label: `${pl.priceListCode} - ${pl.priceListName}` }))}
                          value={price.priceListId || ''}
                          onChange={(value) => handlePriceDefinitionChange(price.localId, 'priceListId', value as string)}
                          placeholder="Fiyat Listesi Seçiniz"
                          helperText=""
                          className={`${errors[`servicePriceDefinitions[${index}].priceListId`] ? 'border-red-300' : 'border-gray-200'}`}
                        />
                        {errors[`servicePriceDefinitions[${index}].priceListId`] && (
                          <div className="flex items-center text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {errors[`servicePriceDefinitions[${index}].priceListId`]}
                          </div>
                        )}
                      </div>
                      <InputField
                        label="Hizmet Fiyatı"
                        type="number"
                        required
                        value={price.servicePrice}
                        onChange={(value) => handlePriceDefinitionChange(price.localId, 'servicePrice', value)}
                        error={errors[`servicePriceDefinitions[${index}].servicePrice`]}
                      />
                      <InputField
                        label="Para Birimi"
                        required
                        value={price.currency}
                        onChange={(value) => handlePriceDefinitionChange(price.localId, 'currency', value as string)}
                        error={errors[`servicePriceDefinitions[${index}].currency`]}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

           
            
          </form>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              İptal
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              {loading && (
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
              )}
              <Save className="w-3 h-3 mr-1" />
              {initialData ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ServiceModal;

