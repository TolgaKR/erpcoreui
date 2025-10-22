import React, { useState, useEffect } from 'react';
import { 
  Save, X, AlertCircle, CheckCircle, Building2, MapPin, 
  Code, ArrowLeft, FileText, Loader2, Eye, EyeOff 
} from 'lucide-react';

// TypeScript interface matching your Java Request DTO
interface WarehouseRequestDto {
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  code: string;
  name: string;
  type: string;
  branchCode: string;
  warehouseBranchCreateCode: string | null; // Nullable
  companyCode: string;
  countryName: string | null; // Nullable
  cityName: string | null; // Nullable
  townName: string | null; // Nullable
  address: string | null; // Nullable
}

interface FormErrors {
  [key: string]: string;
}

interface WarehouseReqPageProps {
  warehouseId?: string; // For edit mode
  onSuccess?: (data: WarehouseRequestDto) => void;
  onCancel?: () => void;
}

const WarehouseReqPage: React.FC<WarehouseReqPageProps> = ({ 
  warehouseId, 
  onSuccess, 
  onCancel 
}) => {
  const [formData, setFormData] = useState<WarehouseRequestDto>({
    menuId: '',
    mainMenuId: '',
    createdUserId: '',
    code: '',
    name: '',
    type: 'MERKEZ',
    branchCode: '',
    warehouseBranchCreateCode: null,
    companyCode: '',
    countryName: null,
    cityName: null,
    townName: null,
    address: null
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [currentStep] = useState(1); // Only value is used for display
  const [showPreview, setShowPreview] = useState(false);

  const isEditMode = Boolean(warehouseId);

  // Load existing data for edit mode
  useEffect(() => {
    if (isEditMode) {
      setIsLoading(true);
      // Simulate API call to load existing warehouse data
      setTimeout(() => {
        const mockData: WarehouseRequestDto = {
          menuId: 'MENU-WH-001',
          mainMenuId: 'MAIN-WH-001',
          createdUserId: 'USER-001',
          code: 'WH-IST-001',
          name: 'İstanbul Merkez Depo',
          type: 'MERKEZ',
          branchCode: 'BR-IST-01',
          warehouseBranchCreateCode: 'WBC-001',
          companyCode: 'COMP001',
          countryName: 'Türkiye',
          cityName: 'İstanbul',
          townName: 'Kadıköy',
          address: 'Atatürk Mahallesi, Vatan Caddesi No:123, Kadıköy/İstanbul'
        };
        setFormData(mockData);
        setIsLoading(false);
      }, 1000);
    }
  }, [isEditMode, warehouseId]);

  // Validation function based on Java annotations
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    // Required fields with max length validation
    if (!formData.menuId.trim()) {
      errors.menuId = 'Menu ID cannot be blank';
    } else if (formData.menuId.length > 36) {
      errors.menuId = 'Menu ID must be max 36 characters';
    }

    if (!formData.mainMenuId.trim()) {
      errors.mainMenuId = 'Main Menu ID cannot be blank';
    } else if (formData.mainMenuId.length > 36) {
      errors.mainMenuId = 'Main Menu ID must be max 36 characters';
    }

    if (!formData.createdUserId.trim()) {
      errors.createdUserId = 'Created User ID cannot be blank';
    } else if (formData.createdUserId.length > 36) {
      errors.createdUserId = 'Created User ID must be max 36 characters';
    }

    if (!formData.code.trim()) {
      errors.code = 'Warehouse code cannot be blank';
    } else if (formData.code.length > 50) {
      errors.code = 'Warehouse code must be max 50 characters';
    }

    if (!formData.name.trim()) {
      errors.name = 'Warehouse name cannot be blank';
    } else if (formData.name.length > 255) {
      errors.name = 'Warehouse name must be max 255 characters';
    }

    if (!formData.type.trim()) {
      errors.type = 'Warehouse type cannot be blank';
    } else if (formData.type.length > 20) {
      errors.type = 'Warehouse type must be max 20 characters';
    }

    if (!formData.branchCode.trim()) {
      errors.branchCode = 'Branch code cannot be blank';
    } else if (formData.branchCode.length > 10) {
      errors.branchCode = 'Branch code must be max 10 characters';
    }

    if (!formData.companyCode.trim()) {
      errors.companyCode = 'Company code cannot be blank';
    } else if (formData.companyCode.length > 10) {
      errors.companyCode = 'Company code must be max 10 characters';
    }

    // Optional fields with only max length validation
    if (formData.warehouseBranchCreateCode && formData.warehouseBranchCreateCode.length > 10) {
      errors.warehouseBranchCreateCode = 'Warehouse branch create code must be max 10 characters';
    }

    if (formData.countryName && formData.countryName.length > 100) {
      errors.countryName = 'Country name must be max 100 characters';
    }

    if (formData.cityName && formData.cityName.length > 100) {
      errors.cityName = 'City name must be max 100 characters';
    }

    if (formData.townName && formData.townName.length > 100) {
      errors.townName = 'Town name must be max 100 characters';
    }

    if (formData.address && formData.address.length > 500) {
      errors.address = 'Address must be max 500 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Prepare data for submission (convert empty strings to null for nullable fields)
      const submitData: WarehouseRequestDto = {
        ...formData,
        warehouseBranchCreateCode: formData.warehouseBranchCreateCode?.trim() || null,
        countryName: formData.countryName?.trim() || null,
        cityName: formData.cityName?.trim() || null,
        townName: formData.townName?.trim() || null,
        address: formData.address?.trim() || null
      };

      showNotification('success', 
        isEditMode ? 'Depo başarıyla güncellendi' : 'Yeni depo başarıyla oluşturuldu'
      );

      if (onSuccess) {
        onSuccess(submitData);
      }

    } catch {
      showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof WarehouseRequestDto, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value === '' ? null : value
    }));
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const InputField = ({ 
    label, 
    name, 
    type = 'text', 
    required = false, 
    maxLength, 
    placeholder,
    children,
    isTextArea = false,
    helpText
  }: {
    label: string;
    name: keyof WarehouseRequestDto;
    type?: string;
    required?: boolean;
    maxLength?: number;
    placeholder?: string;
    children?: React.ReactNode;
    isTextArea?: boolean;
    helpText?: string;
  }) => {
    const value = formData[name] || '';
    const charCount = typeof value === 'string' ? value.length : 0;

    return (
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">
          {label} 
          {required && <span className="text-red-500 ml-1">*</span>}
          {!required && <span className="text-gray-400 ml-1">(İsteğe bağlı)</span>}
        </label>
        
        {children || (
          isTextArea ? (
            <textarea
              value={value as string}
              onChange={(e) => handleInputChange(name, e.target.value)}
              placeholder={placeholder}
              maxLength={maxLength}
              rows={4}
              className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                formErrors[name] ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:border-blue-500'
              }`}
            />
          ) : (
            <input
              type={type}
              value={value as string}
              onChange={(e) => handleInputChange(name, e.target.value)}
              placeholder={placeholder}
              maxLength={maxLength}
              className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                formErrors[name] ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:border-blue-500'
              }`}
            />
          )
        )}

        <div className="flex justify-between items-start">
          <div className="flex-1">
            {formErrors[name] && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                <span>{formErrors[name]}</span>
              </div>
            )}
            {helpText && !formErrors[name] && (
              <p className="text-xs text-gray-500 mt-1">{helpText}</p>
            )}
          </div>
          
          {maxLength && (
            <div className={`text-xs mt-1 ${
              charCount > maxLength * 0.9 ? 'text-red-500' : 'text-gray-500'
            }`}>
              {charCount}/{maxLength}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Depo bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 z-[100000] relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg max-w-md ${
            notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0" />
              )}
              <span className={`text-sm font-medium ${
                notification.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {onCancel && (
                <button
                  onClick={onCancel}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {isEditMode ? 'Depo Düzenle' : 'Yeni Depo Oluştur'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {isEditMode 
                    ? 'Mevcut depo bilgilerini güncelleyin' 
                    : 'Yeni bir depo oluşturmak için gerekli bilgileri doldurun'
                  }
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                {showPreview ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                {showPreview ? 'Önizlemeyi Gizle' : 'Önizleme'}
              </button>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  1
                </div>
                <span className="ml-2 text-sm font-medium">Temel Bilgiler</span>
              </div>
              <div className={`w-16 h-0.5 ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
              <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  2
                </div>
                <span className="ml-2 text-sm font-medium">Depo Detayları</span>
              </div>
              <div className={`w-16 h-0.5 ${currentStep >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
              <div className={`flex items-center ${currentStep >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  3
                </div>
                <span className="ml-2 text-sm font-medium">Lokasyon Bilgileri</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: System Information */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center mb-6">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Code className="w-5 h-5 text-blue-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900 ml-3">Sistem Bilgileri</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    label="Menu ID"
                    name="menuId"
                    required
                    maxLength={36}
                    placeholder="Örn: MENU-WH-001"
                    helpText="Benzersiz menu tanımlayıcısı"
                  />
                  
                  <InputField
                    label="Ana Menu ID"
                    name="mainMenuId"
                    required
                    maxLength={36}
                    placeholder="Örn: MAIN-WH-001"
                    helpText="Üst menu referansı"
                  />
                  
                  <div className="md:col-span-2">
                    <InputField
                      label="Oluşturan Kullanıcı ID"
                      name="createdUserId"
                      required
                      maxLength={36}
                      placeholder="Örn: USER-001"
                      helpText="Sisteme kaydeden kullanıcının ID'si"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Warehouse Information */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center mb-6">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Building2 className="w-5 h-5 text-green-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900 ml-3">Depo Bilgileri</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    label="Depo Kodu"
                    name="code"
                    required
                    maxLength={50}
                    placeholder="Örn: WH-IST-001"
                    helpText="Benzersiz depo kodu"
                  />
                  
                  <InputField
                    label="Depo Tipi"
                    name="type"
                    required
                    maxLength={20}
                  >
                    <select
                      value={formData.type}
                      onChange={(e) => handleInputChange('type', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.type ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="MERKEZ">Merkez Depo</option>
                      <option value="BOLGE">Bölge Deposu</option>
                      <option value="DAGITIM">Dağıtım Merkezi</option>
                      <option value="YEREL">Yerel Depo</option>
                      <option value="TRANSIT">Transit Depo</option>
                    </select>
                  </InputField>
                  
                  <div className="md:col-span-2">
                    <InputField
                      label="Depo Adı"
                      name="name"
                      required
                      maxLength={255}
                      placeholder="Örn: İstanbul Merkez Depo"
                      helpText="Deponun tam adı"
                    />
                  </div>
                  
                  <InputField
                    label="Şube Kodu"
                    name="branchCode"
                    required
                    maxLength={10}
                    placeholder="Örn: BR-IST-01"
                  />
                  
                  <InputField
                    label="Şirket Kodu"
                    name="companyCode"
                    required
                    maxLength={10}
                    placeholder="Örn: COMP001"
                  />
                  
                  <div className="md:col-span-2">
                    <InputField
                      label="Depo Şube Oluşturma Kodu"
                      name="warehouseBranchCreateCode"
                      maxLength={10}
                      placeholder="Örn: WBC-001"
                      helpText="Depo ile şube arasındaki ilişki kodu"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Location Information */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center mb-6">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <MapPin className="w-5 h-5 text-purple-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900 ml-3">Lokasyon Bilgileri</h2>
                  <span className="ml-2 text-sm text-gray-500">(Tüm alanlar isteğe bağlı)</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <InputField
                    label="Ülke"
                    name="countryName"
                    maxLength={100}
                    placeholder="Örn: Türkiye"
                  >
                    <select
                      value={formData.countryName || ''}
                      onChange={(e) => handleInputChange('countryName', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.countryName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Seçiniz...</option>
                      <option value="Türkiye">Türkiye</option>
                      <option value="Almanya">Almanya</option>
                      <option value="Fransa">Fransa</option>
                      <option value="İngiltere">İngiltere</option>
                      <option value="ABD">ABD</option>
                    </select>
                  </InputField>
                  
                  <InputField
                    label="Şehir"
                    name="cityName"
                    maxLength={100}
                    placeholder="Örn: İstanbul"
                  />
                  
                  <InputField
                    label="İlçe"
                    name="townName"
                    maxLength={100}
                    placeholder="Örn: Kadıköy"
                  />
                </div>
                
                <div className="mt-6">
                  <InputField
                    label="Adres"
                    name="address"
                    maxLength={500}
                    placeholder="Tam adres bilgisi..."
                    isTextArea
                    helpText="Deponun detaylı adres bilgisi"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-end space-x-4">
                  {onCancel && (
                    <button
                      type="button"
                      onClick={onCancel}
                      disabled={isSubmitting}
                      className="px-6 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <X className="w-4 h-4 mr-2 inline" />
                      İptal
                    </button>
                  )}
                  
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isEditMode ? 'Güncelleniyor...' : 'Oluşturuluyor...'}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {isEditMode ? 'Güncelle' : 'Oluştur'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Preview Sidebar */}
          {showPreview && (
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
                <div className="flex items-center mb-4">
                  <FileText className="w-5 h-5 text-gray-600 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900">Önizleme</h3>
                </div>
                
                <div className="space-y-4 text-sm">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Sistem Bilgileri</h4>
                    <div className="space-y-1 text-gray-600">
                      <p>Menu ID: {formData.menuId || '-'}</p>
                      <p>Ana Menu ID: {formData.mainMenuId || '-'}</p>
                      <p>Kullanıcı ID: {formData.createdUserId || '-'}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Depo Bilgileri</h4>
                    <div className="space-y-1 text-gray-600">
                      <p>Kod: {formData.code || '-'}</p>
                      <p>Ad: {formData.name || '-'}</p>
                      <p>Tip: {formData.type || '-'}</p>
                      <p>Şube: {formData.branchCode || '-'}</p>
                      <p>Şirket: {formData.companyCode || '-'}</p>
                      <p>WBC Kodu: {formData.warehouseBranchCreateCode || '-'}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Lokasyon</h4>
                    <div className="space-y-1 text-gray-600">
                      <p>Ülke: {formData.countryName || '-'}</p>
                      <p>Şehir: {formData.cityName || '-'}</p>
                      <p>İlçe: {formData.townName || '-'}</p>
                      <p>Adres: {formData.address ? 
                        (formData.address.length > 50 ? 
                          formData.address.substring(0, 50) + '...' : 
                          formData.address
                        ) : '-'
                      }</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WarehouseReqPage;