import React, { useState, useEffect } from 'react';
import {
  Save,
  ArrowLeft,
  Briefcase,
  Building2,
  Settings,
  AlertCircle,
  CheckCircle,
  X,
  Info,
  Award,
  Zap,
  Star,
  Plus,
  Trash2
} from 'lucide-react';
import { getAllUnits } from '../../services/unitService';
import { getAllTaxes } from '../../services/taxService';
import { getAllPriceTypes } from '../../services/priceTypeService';
import { ServiceMainGroupService } from '../../services/serviceMainGroupService';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { ServiceMainGroupResponseDto } from '../../types/serviceMainGroup';
import { PriceTypeResponseDto, ServicePriceDefinitionRequestDto } from '../../types/service';
import { useAuth } from '../../context';
import { v4 as uuidv4 } from 'uuid';
import { createServiceCard, ServiceCardRequest } from '../../services/serviceService';
import { ServicePriceListService } from '../../services/servicePriceListService';
import { ServicePriceListResponseDto as ServicePriceListDto } from '../../types/servicePrice';

interface ServicePrice extends ServicePriceDefinitionRequestDto {
  localId: string;
}

interface ServiceCardFormState {
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  name: string;
  code: string;
  mainGroupId: string;
  unit: string;
  taxRate: number | null;
  isActive: boolean;
  branchCode: string;
  companyCode: string;
  servicePriceDefinitions: ServicePrice[];
}

interface ValidationError {
  field: string;
  message: string;
}

interface FieldInfo {
  label: string;
  placeholder: string;
  maxLength: number;
  required: boolean;
  type: 'text' | 'number' | 'select' | 'checkbox';
  options?: { value: string; label: string }[];
  description?: string;
  category: 'basic' | 'system' | 'business';
}

const ServiceCardCreatePage: React.FC = () => {
  const { user } = useAuth();
  
  // Database Data States
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [serviceMainGroups, setServiceMainGroups] = useState<ServiceMainGroupResponseDto[]>([]);
  const [priceTypes, setPriceTypes] = useState<PriceTypeResponseDto[]>([]);
  const [servicePriceLists, setServicePriceLists] = useState<ServicePriceListDto[]>([]);
  
  const [formData, setFormData] = useState<ServiceCardFormState>({
    menuId: '',
    mainMenuId: '',
    createdUserId: '',
    name: '',
    code: '',
    mainGroupId: '',
    unit: '', // Birim veritabanından seçilecek
    taxRate: null, // KDV oranı veritabanından seçilecek
    isActive: true,
    branchCode: user?.branchId || '001',
    companyCode: user?.companyId || '001',
    servicePriceDefinitions: []
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showValidationSummary, setShowValidationSummary] = useState(false);
  const [activeSection, setActiveSection] = useState<'basic' | 'system' | 'business'>('basic');

  // Load initial data from database
  useEffect(() => {
    const loadInitialData = async () => {
      if (!user?.companyId) return;

      try {
        // Paralel olarak units, taxes, serviceMainGroups ve priceTypes verilerini çek
        const [unitsResponse, taxesResponse, serviceMainGroupsData, priceTypesResponse, priceListsResponse] = await Promise.all([
          getAllUnits(user.companyId),
          getAllTaxes(user.companyId),
          ServiceMainGroupService.getAllServiceMainGroupsByCompany(user.companyId),
          getAllPriceTypes(user.companyId).catch(() => ({ ok: false, data: [] })),
          ServicePriceListService.getActiveServicePriceLists(user.companyId).catch(() => ({ ok: false, data: [] }))
        ]);

        // API response'ları kontrol et
        const unitsData = unitsResponse.ok ? unitsResponse.data : [];
        const taxesData = taxesResponse.ok ? taxesResponse.data : [];
        const mainGroupsData = serviceMainGroupsData || [];
        const priceTypesData = priceTypesResponse.ok ? priceTypesResponse.data : [];
        const priceListsData = priceListsResponse.ok ? (priceListsResponse.data || []) : [];

        setUnits(unitsData);
        setTaxes(taxesData);
        setServiceMainGroups(mainGroupsData);
        setPriceTypes(priceTypesData);
        setServicePriceLists(priceListsData);

        // İlk değerleri form'a set et
        setFormData(prev => ({
          ...prev,
          unit: unitsData.length > 0 ? unitsData[0].unitId : '',
          taxRate: taxesData.length > 0 ? taxesData[0].taxRate : null,
          mainGroupId: mainGroupsData.length > 0 ? mainGroupsData[0].mainGroupId : '',
          branchCode: user.branchId || '001',
          companyCode: user.companyId || '001'
        }));
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };

    loadInitialData();
  }, [user?.companyId, user?.branchId]);

  // Field configurations with service-specific customizations
  const fieldConfigs: Record<keyof ServiceCardFormState, FieldInfo> = {
    menuId: {
      label: 'Menü ID',
      placeholder: 'Hizmet menü referansını girin',
      maxLength: 36,
      required: true,
      type: 'text',
      description: 'Hizmet menüsü sistem referansı',
      category: 'system'
    },
    mainMenuId: {
      label: 'Ana Menü ID',
      placeholder: 'Ana menü referansını girin',
      maxLength: 36,
      required: true,
      type: 'text',
      description: 'Üst seviye menü referansı',
      category: 'system'
    },
    createdUserId: {
      label: 'Oluşturan Kullanıcı ID',
      placeholder: 'Kullanıcı referansını girin',
      maxLength: 36,
      required: true,
      type: 'text',
      description: 'Hizmet kartını oluşturan kullanıcı',
      category: 'system'
    },
    name: {
      label: 'Hizmet Adı',
      placeholder: 'Hizmet adını tanımlayın (ör: Web Tasarım Hizmeti)',
      maxLength: 255,
      required: true,
      type: 'text',
      description: 'Müşterilere sunulan hizmetin açıklayıcı adı',
      category: 'basic'
    },
    code: {
      label: 'Hizmet Kodu',
      placeholder: 'SRV001, CONS002, TRAIN003 gibi',
      maxLength: 50,
      required: true,
      type: 'text',
      description: 'Benzersiz hizmet tanımlama kodu',
      category: 'basic'
    },
    mainGroupId: {
      label: 'Hizmet Ana Grubu',
      placeholder: 'Hizmet ana grubunu seçin',
      maxLength: 0,
      required: true,
      type: 'select',
      options: serviceMainGroups.map(group => ({ value: group.mainGroupId, label: group.mainGroupName })),
      description: 'Hizmet ana kategori sınıflandırması',
      category: 'business'
    },
    unit: {
      label: 'Hizmet Birimi',
      placeholder: 'Faturalandırma birimini seçin',
      maxLength: 10,
      required: true,
      type: 'select',
      options: units.map(unit => ({ value: unit.unitId, label: unit.unitName })),
      description: 'Hizmetin faturalandırma ve ölçüm birimi',
      category: 'basic'
    },
    taxRate: {
      label: 'KDV Oranı (%)',
      placeholder: '18.00',
      maxLength: 0,
      required: true,
      type: 'number',
      description: 'Hizmet için geçerli vergi oranı',
      category: 'business'
    },
    isActive: {
      label: 'Hizmet Durumu',
      placeholder: '',
      maxLength: 0,
      required: true,
      type: 'checkbox',
      description: 'Hizmetin aktif olarak sunulup sunulmadığı',
      category: 'business'
    },
    branchCode: {
      label: 'Şube Kodu',
      placeholder: '001, 002, 003 gibi',
      maxLength: 10,
      required: true,
      type: 'text',
      description: 'Hizmeti sunan şube referansı',
      category: 'business'
    },
    companyCode: {
      label: 'Şirket Kodu',
      placeholder: '001, 002, 003 gibi',
      maxLength: 10,
      required: true,
      type: 'text',
      description: 'Hizmeti sunan şirket referansı',
      category: 'business'
    }
  };

  const validateField = (field: keyof ServiceCardRequest, value: ServiceCardRequest[keyof ServiceCardRequest]): string | null => {
    const config = fieldConfigs[field];
    
    if (config.required) {
      if (field === 'taxRate' && (value === null || value === undefined)) {
        return `${config.label} zorunludur`;
      }
      if (field === 'isActive' && typeof value !== 'boolean') {
        return `${config.label} zorunludur`;
      }
      if (typeof value === 'string' && value.trim() === '') {
        return `${config.label} zorunludur`;
      }
    }

    if (typeof value === 'string' && config.maxLength > 0 && value.length > config.maxLength) {
      return `${config.label} maksimum ${config.maxLength} karakter olabilir`;
    }

    // Service-specific validations
    if (field === 'taxRate' && typeof value === 'number' && value !== null) {
      if (value < 0 || value > 100) {
        return 'KDV oranı 0-100 arasında olmalıdır';
      }
    }

    if (field === 'code' && typeof value === 'string' && value.length > 0) {
      if (!/^[A-Z0-9]+$/.test(value)) {
        return 'Hizmet kodu sadece büyük harf ve rakam içermelidir';
      }
    }

    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationError[] = [];
    
    (Object.keys(formData) as Array<keyof ServiceCardFormState>).forEach(field => {
      const error = validateField(field as any, (formData as any)[field]);
      if (error) {
        newErrors.push({ field, message: error });
      }
    });

    // Çoklu fiyat tanımı validasyonu
    formData.servicePriceDefinitions.forEach((p, idx) => {
      if (!p.priceListId) newErrors.push({ field: `servicePriceDefinitions[${idx}].priceListId`, message: `Fiyat Tanımı #${idx + 1}: Fiyat listesi seçilmelidir.` });
      if (!p.priceType) newErrors.push({ field: `servicePriceDefinitions[${idx}].priceType`, message: `Fiyat Tanımı #${idx + 1}: Fiyat tipi seçilmelidir.` });
      if (!p.currency) newErrors.push({ field: `servicePriceDefinitions[${idx}].currency`, message: `Fiyat Tanımı #${idx + 1}: Para birimi seçilmelidir.` });
    });

    setErrors(newErrors);
    setShowValidationSummary(newErrors.length > 0);
    return newErrors.length === 0;
  };

  const handleInputChange = (field: keyof ServiceCardFormState, value: ServiceCardFormState[keyof ServiceCardFormState]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear specific field error
    setErrors(prev => prev.filter(error => error.field !== field));
    
    // Hide validation summary if errors are being corrected
    if (errors.length <= 1) {
      setShowValidationSummary(false);
    }
  };

  // Price Definition Functions
  const handleAddPriceDefinition = () => {
    const defaultPriceListId = servicePriceLists.length > 0 ? servicePriceLists[0].servicePriceListId : '';
    setFormData(prev => ({
      ...prev,
      servicePriceDefinitions: [
        ...prev.servicePriceDefinitions,
        {
          localId: uuidv4(),
          serviceId: '',
          companyId: user?.companyId || '',
          branchId: user?.branchId || '',
          priceListId: defaultPriceListId,
          servicePrice: 0,
          currency: 'TL',
          priceType: priceTypes.length > 0 ? priceTypes[0].priceTypeId : ''
        }
      ]
    }));
  };

  const handleRemovePriceDefinition = (localId: string) => {
    setFormData(prev => ({
      ...prev,
      servicePriceDefinitions: prev.servicePriceDefinitions.filter(p => p.localId !== localId)
    }));
  };

  const handlePriceDefinitionChange = (localId: string, field: keyof ServicePrice, value: any) => {
    setFormData(prev => ({
      ...prev,
      servicePriceDefinitions: prev.servicePriceDefinitions.map(p =>
        p.localId === localId ? { ...p, [field]: value } : p
      )
    }));
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    if (!user?.companyId || !user?.branchId) {
      alert('Şirket veya şube bilgileri eksik. Lütfen tekrar giriş yapın.');
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('Hizmet kartı oluşturuluyor:', formData);
      
      // formData'yı ServiceCardRequest formatına dönüştür
      const serviceCardRequest: Omit<ServiceCardRequest, 'serviceId'> = {
        serviceCode: formData.code,
        serviceName: formData.name,
        unitId: formData.unit,
        taxRate: formData.taxRate || 0,
        isActive: formData.isActive,
        companyId: user.companyId,
        branchId: user.branchId,
        mainGroupId: formData.mainGroupId || undefined,
        servicePriceDefinitions: formData.servicePriceDefinitions.map(({ localId: _localId, ...price }) => ({
          companyId: user.companyId,
          branchId: user.branchId,
          priceListId: price.priceListId,
          servicePrice: price.servicePrice,
          currency: price.currency,
          priceType: price.priceType,
        })),
      };

      console.log('API çağrısı yapılıyor:', serviceCardRequest);
      
      const response = await createServiceCard(
        serviceCardRequest,
        user.companyId,
        user.branchId
      );

      if (response.ok && response.data) {
        console.log('Hizmet kartı başarıyla oluşturuldu:', response.data);
        setIsSaved(true);
        setTimeout(() => {
          setIsSaved(false);
          // Form reset
          setFormData({
            menuId: '',
            mainMenuId: '',
            createdUserId: '',
            name: '',
            code: '',
            mainGroupId: serviceMainGroups.length > 0 ? serviceMainGroups[0].mainGroupId : '',
            unit: units.length > 0 ? units[0].unitId : '',
            taxRate: taxes.length > 0 ? taxes[0].taxRate : null,
            isActive: true,
            branchCode: user?.branchId || '001',
            companyCode: user?.companyId || '001',
            servicePriceDefinitions: []
          });
          setActiveSection('basic');
        }, 2000);
      } else {
        throw new Error(response.message || 'Hizmet kartı oluşturulurken bir hata oluştu.');
      }
    } catch (error: any) {
      console.error('Hata:', error);
      alert(error.message || 'Hizmet kartı oluşturulurken bir hata oluştu!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    console.log('Hizmet listesine dönülüyor...');
    // Router navigation would go here
  };

  const getFieldError = (field: string): string | null => {
    const error = errors.find(e => e.field === field);
    return error ? error.message : null;
  };

  const getRemainingChars = (field: keyof ServiceCardRequest, value: string): number => {
    const config = fieldConfigs[field];
    return config.maxLength > 0 ? config.maxLength - value.length : 0;
  };

  const getFieldsByCategory = (category: 'basic' | 'system' | 'business') => {
    return (Object.keys(fieldConfigs) as Array<keyof ServiceCardRequest>).filter(
      field => fieldConfigs[field].category === category
    );
  };

  const getSectionIcon = (category: 'basic' | 'system' | 'business') => {
    switch (category) {
      case 'basic': return <Briefcase className="w-5 h-5" />;
      case 'system': return <Settings className="w-5 h-5" />;
      case 'business': return <Building2 className="w-5 h-5" />;
    }
  };

  const getSectionTitle = (category: 'basic' | 'system' | 'business') => {
    switch (category) {
      case 'basic': return 'Temel Hizmet Bilgileri';
      case 'system': return 'Sistem Referansları';
      case 'business': return 'İş Kuralları';
    }
  };

  const renderField = (field: keyof ServiceCardRequest) => {
    const config = fieldConfigs[field];
    const error = getFieldError(field);
    const value = formData[field];

    const baseClasses = `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ${
      error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'
    }`;

    switch (config.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <input
              type="text"
              value={value as string}
              onChange={(e) => handleInputChange(field, field === 'code' ? e.target.value.toUpperCase() : e.target.value)}
              placeholder={config.placeholder}
              maxLength={config.maxLength}
              className={baseClasses}
            />
            {config.maxLength > 0 && (
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">{config.description}</span>
                <span className={`font-medium ${getRemainingChars(field, value as string) < 10 ? 'text-orange-500' : 'text-gray-400'}`}>
                  {(value as string).length}/{config.maxLength}
                </span>
              </div>
            )}
          </div>
        );

      case 'number':
        // KDV alanı için özel dropdown
        if (field === 'taxRate') {
          return (
            <div className="space-y-2">
              <select
                value={value as number || ''}
                onChange={(e) => handleInputChange(field, parseFloat(e.target.value) || null)}
                className={baseClasses}
              >
                <option value="">KDV Oranı Seçiniz</option>
                {taxes.map(tax => (
                  <option key={tax.taxId} value={tax.taxRate}>
                    {tax.taxRate === 0 ? 'KDV Muaf (%0)' : `%${tax.taxRate} KDV`}
                  </option>
                ))}
              </select>
              <div className="text-xs text-gray-500">{config.description}</div>
            </div>
          );
        }
        
        // Diğer number alanları için varsayılan input
        return (
          <div className="space-y-2">
            <div className="relative">
              <input
                type="number"
                value={value as number || ''}
                onChange={(e) => handleInputChange(field, parseFloat(e.target.value) || null)}
                placeholder={config.placeholder}
                min="0"
                max="100"
                step="0.01"
                className={`${baseClasses} pr-8`}
              />
              <span className="absolute right-3 top-2.5 text-gray-400 text-sm">%</span>
            </div>
            <div className="text-xs text-gray-500">{config.description}</div>
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <select
              value={value as string}
              onChange={(e) => handleInputChange(field, e.target.value)}
              className={baseClasses}
            >
              <option value="">
                {field === 'unit' ? 'Birim Seçiniz' : 
                 field === 'mainGroupId' ? 'Hizmet Ana Grubu Seçiniz' : 
                 'Seçiniz'}
              </option>
              {config.options?.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className="text-xs text-gray-500">{config.description}</div>
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                checked={value as boolean}
                onChange={(e) => handleInputChange(field, e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex items-center space-x-2">
                {formData.isActive ? (
                  <Zap className="w-4 h-4 text-green-500" />
                ) : (
                  <X className="w-4 h-4 text-red-500" />
                )}
                <span className="text-sm font-medium text-gray-700">
                  {formData.isActive ? 'Hizmet aktif olarak sunuluyor' : 'Hizmet geçici olarak durduruldu'}
                </span>
              </div>
            </div>
            <div className="text-xs text-gray-500">{config.description}</div>
          </div>
        );

      default:
        return null;
    }
  };

  const completionPercentage = Math.round(
    (Object.values(formData).filter(value => 
      value !== '' && value !== null && value !== undefined
    ).length / Object.keys(formData).length) * 100
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Success Animation */}
        {isSaved && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 z-50 animate-bounce">
            <CheckCircle className="w-6 h-6" />
            <div>
              <div className="font-semibold">Harika! 🎉</div>
              <div className="text-sm">Hizmet kartı başarıyla oluşturuldu!</div>
            </div>
          </div>
        )}

        {/* Elegant Header */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleBack}
                  className="p-3 hover:bg-white/20 rounded-xl transition-all duration-200"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                    <Briefcase className="w-10 h-10" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold mb-2">Yeni Hizmet Kartı</h1>
                    <p className="text-blue-100 text-lg">Müşterilerinize sunacağınız hizmeti tanımlayın</p>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-blue-100 mb-1">Form Tamamlanma</div>
                <div className="text-2xl font-bold">{completionPercentage}%</div>
                <div className="w-24 bg-white/20 rounded-full h-2 mt-2">
                  <div 
                    className="bg-white h-2 rounded-full transition-all duration-500"
                    style={{ width: `${completionPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Section Navigation */}
          <div className="px-8 py-4 border-b border-gray-100">
            <div className="flex space-x-1">
              {(['basic', 'business', 'system'] as const).map(section => (
                <button
                  key={section}
                  onClick={() => setActiveSection(section)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    activeSection === section
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {getSectionIcon(section)}
                  <span>{getSectionTitle(section)}</span>
                  {getFieldsByCategory(section).some(field => getFieldError(field)) && (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Validation Summary */}
        {showValidationSummary && errors.length > 0 && (
          <div className="bg-red-50 border-l-4 border-red-400 rounded-r-xl p-6 mb-8 shadow-lg">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-red-800 mb-3">
                  Lütfen aşağıdaki alanları kontrol edin:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {errors.map((error, index) => (
                    <div key={index} className="flex items-center space-x-2 text-red-700">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-sm">{error.message}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowValidationSummary(false)}
                className="text-red-500 hover:text-red-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-8">
                <div className="flex items-center space-x-3 mb-8">
                  {getSectionIcon(activeSection)}
                  <h2 className="text-2xl font-bold text-gray-900">{getSectionTitle(activeSection)}</h2>
                </div>

                {/* Price Definitions Section - Always visible */}
                {activeSection === 'business' && (
                  <div className="mb-8 p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border-2 border-green-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-gray-900 flex items-center">
                        💰 Hizmet Fiyat Tanımları
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddPriceDefinition}
                        className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Yeni Fiyat Ekle
                      </button>
                    </div>

                    {formData.servicePriceDefinitions.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        Henüz fiyat tanımı eklenmedi. "Yeni Fiyat Ekle" butonuna tıklayarak başlayın.
                      </p>
                    )}

                    <div className="space-y-4">
                      {formData.servicePriceDefinitions.map((price, index) => (
                        <div key={price.localId} className="bg-white p-4 rounded-lg border border-gray-200 relative">
                          <button
                            type="button"
                            onClick={() => handleRemovePriceDefinition(price.localId)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pr-8">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Fiyat Listesi <span className="text-red-500">*</span>
                              </label>
                              <select
                                value={price.priceListId || ''}
                                onChange={(e) => handlePriceDefinitionChange(price.localId, 'priceListId', e.target.value)}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                              >
                                <option value="">Fiyat listesi seçiniz</option>
                                {servicePriceLists.map((pl) => (
                                  <option key={pl.servicePriceListId} value={pl.servicePriceListId}>
                                    {pl.priceListCode} - {pl.priceListName}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Fiyat <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="number"
                                value={price.servicePrice}
                                onChange={(e) => handlePriceDefinitionChange(price.localId, 'servicePrice', parseFloat(e.target.value) || 0)}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                                placeholder="0.00"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Para Birimi <span className="text-red-500">*</span>
                              </label>
                              <select
                                value={price.currency}
                                onChange={(e) => handlePriceDefinitionChange(price.localId, 'currency', e.target.value)}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                              >
                                <option value="TL">TL</option>
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Fiyat Tipi <span className="text-red-500">*</span>
                              </label>
                              <select
                                value={price.priceType}
                                onChange={(e) => handlePriceDefinitionChange(price.localId, 'priceType', e.target.value)}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                              >
                                {priceTypes.length === 0 && <option value="">Fiyat tipi yükleniyor...</option>}
                                {priceTypes.map(pt => (
                                  <option key={pt.priceTypeId} value={pt.priceTypeId}>
                                    {pt.priceTypeName}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Hizmet Adı ve Hizmet Kodu aynı kalacak */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {fieldConfigs['name'].label} <span className="text-red-500 ml-1">*</span>
                    </label>
                    {renderField('name')}
                    {getFieldError('name') && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{getFieldError('name')}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {fieldConfigs['code'].label} <span className="text-red-500 ml-1">*</span>
                    </label>
                    {renderField('code')}
                    {getFieldError('code') && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{getFieldError('code')}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* KDV ve Birim yan yana (ilk KDV, sonra birim) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {fieldConfigs['taxRate'].label} <span className="text-red-500 ml-1">*</span>
                    </label>
                    {renderField('taxRate')}
                    {getFieldError('taxRate') && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{getFieldError('taxRate')}</span>
                        </p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {fieldConfigs['unit'].label} <span className="text-red-500 ml-1">*</span>
                      <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Faturalandırma Birimi</span>
                    </label>
                    {renderField('unit')}
                    {getFieldError('unit') && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{getFieldError('unit')}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Ana Grup devamediyor */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {fieldConfigs['mainGroupId'].label} <span className="text-red-500 ml-1">*</span>
                      <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Hizmet Kategorisi</span>
                    </label>
                    {renderField('mainGroupId')}
                    {getFieldError('mainGroupId') && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{getFieldError('mainGroupId')}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Aktiflik (Durum) Alanı */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {fieldConfigs['isActive'].label}
                    </label>
                    {renderField('isActive')}
                    {getFieldError('isActive') && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{getFieldError('isActive')}</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section Navigation */}
                <div className="flex justify-between mt-12 pt-8 border-t border-gray-100">
                  <button
                    onClick={() => {
                      const sections: Array<'basic' | 'business' | 'system'> = ['basic', 'business', 'system'];
                      const currentIndex = sections.indexOf(activeSection);
                      if (currentIndex > 0) {
                        setActiveSection(sections[currentIndex - 1]);
                      }
                    }}
                    disabled={activeSection === 'basic'}
                    className="flex items-center px-6 py-3 text-gray-600 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Önceki Bölüm
                  </button>

                  <button
                    onClick={() => {
                      const sections: Array<'basic' | 'business' | 'system'> = ['basic', 'business', 'system'];
                      const currentIndex = sections.indexOf(activeSection);
                      if (currentIndex < sections.length - 1) {
                        setActiveSection(sections[currentIndex + 1]);
                      }
                    }}
                    disabled={activeSection === 'system'}
                    className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    Sonraki Bölüm
                    <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Panel */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                Hızlı İşlemler
              </h3>
              <div className="space-y-4">
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center px-4 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Oluşturuluyor...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-3" />
                      Hizmet Kartını Kaydet
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleBack}
                  className="w-full flex items-center justify-center px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Hizmet Listesine Dön
                </button>
              </div>
            </div>

            {/* Progress Panel */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border border-blue-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <Award className="w-5 h-5 mr-2 text-blue-600" />
                Form İlerlemesi
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Toplam Alan:</span>
                  <span className="font-semibold text-gray-900">11</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tamamlanan:</span>
                  <span className="font-semibold text-green-600">
                    {Object.values(formData).filter(value => 
                      value !== '' && value !== null && value !== undefined
                    ).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Hatalar:</span>
                  <span className={`font-semibold ${errors.length > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {errors.length}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${completionPercentage}%` }}
                  ></div>
                </div>
                <div className="text-center text-2xl font-bold text-gray-900">
                  {completionPercentage}% Tamamlandı
                </div>
              </div>
            </div>

            {/* Help Panel */}
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
              <div className="flex items-start space-x-3">
                <Info className="w-6 h-6 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-amber-800">
                  <h4 className="font-semibold mb-3">💡 Hizmet Kartı İpuçları</h4>
                  <ul className="space-y-2 text-amber-700">
                    <li>• Hizmet kodunu kısa ve anlaşılır tutun</li>
                    <li>• Birim seçimi faturalandırma sürecini etkiler</li>
                    <li>• KDV oranını mevzuata uygun belirleyin</li>
                    <li>• Ana grup kategorisini doğru seçin</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCardCreatePage;