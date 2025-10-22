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
  Star
} from 'lucide-react';
import { getAllUnits } from '../../services/unitService';
import { getAllTaxes } from '../../services/taxService';
import { ServiceMainGroupService } from '../../services/serviceMainGroupService';
import { UnitResponseDto } from '../../types/unit';
import { TaxResponseDto } from '../../types/tax';
import { ServiceMainGroupResponseDto } from '../../types/serviceMainGroup';
import { useAuth } from '../../context/AuthContext';

interface ServiceCardRequest {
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
  
  const [formData, setFormData] = useState<ServiceCardRequest>({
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
    companyCode: user?.companyId || '001'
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
        // Paralel olarak units, taxes ve serviceMainGroups verilerini çek
        const [unitsResponse, taxesResponse, serviceMainGroupsData] = await Promise.all([
          getAllUnits(user.companyId),
          getAllTaxes(user.companyId),
          ServiceMainGroupService.getAllServiceMainGroupsByCompany(user.companyId)
        ]);

        // API response'ları kontrol et
        const unitsData = unitsResponse.ok ? unitsResponse.data : [];
        const taxesData = taxesResponse.ok ? taxesResponse.data : [];
        const mainGroupsData = serviceMainGroupsData || [];

        setUnits(unitsData);
        setTaxes(taxesData);
        setServiceMainGroups(mainGroupsData);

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
  const fieldConfigs: Record<keyof ServiceCardRequest, FieldInfo> = {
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
    
    (Object.keys(formData) as Array<keyof ServiceCardRequest>).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors.push({ field, message: error });
      }
    });

    setErrors(newErrors);
    setShowValidationSummary(newErrors.length > 0);
    return newErrors.length === 0;
  };

  const handleInputChange = (field: keyof ServiceCardRequest, value: ServiceCardRequest[keyof ServiceCardRequest]) => {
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

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('Hizmet kartı oluşturuluyor:', formData);
      
      // API call simulation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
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
          companyCode: user?.companyId || '001'
        });
        setActiveSection('basic');
      }, 2000);
    } catch (error) {
      console.error('Hata:', error);
      alert('Hizmet kartı oluşturulurken bir hata oluştu!');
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {getFieldsByCategory(activeSection).map(field => (
                    <div key={field} className={field === 'name' || field === 'mainGroupId' ? 'md:col-span-2' : ''}>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        {fieldConfigs[field].label} 
                        <span className="text-red-500 ml-1">*</span>
                        {field === 'unit' && (
                          <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                            Faturalandırma Birimi
                          </span>
                        )}
                        {field === 'mainGroupId' && (
                          <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                            Hizmet Kategorisi
                          </span>
                        )}
                      </label>
                      {renderField(field)}
                      {getFieldError(field) && (
                        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm text-red-600 flex items-center space-x-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{getFieldError(field)}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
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