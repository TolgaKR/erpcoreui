import React, { useState, useEffect } from 'react';
import { 
  X, Save, CreditCard, Building2, Users, 
  MapPin, Calendar,
  Wifi as WifiIcon
} from 'lucide-react';

// TypeScript Interfaces
interface PosCardFormData {
  posCode: string;
  posName: string;
  serialNumber: string;
  model: string;
  brand: string;
  terminalId: string;
  merchantId: string;
  bankName: string;
  commissionRate: number;
  isActive: boolean;
  isOnline: boolean;
  location: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  installationDate: string;
  nextMaintenanceDate: string;
  dailyTransactionLimit: number;
  createdUserId: string;
  branchCode: string;
  companyCode: string;
  ipAddress: string;
  connectionType: 'ETHERNET' | 'WIFI' | 'GPRS' | 'DIAL_UP';
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';
}

interface PosCardResponse {
  id: string;
  posCode: string;
  posName: string;
  serialNumber: string;
  model: string;
  brand: string;
  terminalId: string;
  merchantId: string;
  bankName: string;
  commissionRate: number;
  isActive: boolean;
  isOnline: boolean;
  location: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  installationDate: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate: string;
  dailyTransactionLimit: number;
  monthlyTransactionCount: number;
  monthlyTransactionAmount: number;
  createdUserId: string;
  createdAt: string;
  branchCode: string;
  companyCode: string;
  ipAddress?: string;
  connectionType: 'ETHERNET' | 'WIFI' | 'GPRS' | 'DIAL_UP';
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';
}

interface PosCardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: PosCardFormData) => void;
  initialData: PosCardResponse | null;
  loading: boolean;
  errors: { [key: string]: string };
}

const PosCardModal: React.FC<PosCardModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors
}) => {
  const [formData, setFormData] = useState<PosCardFormData>({
    posCode: '',
    posName: '',
    serialNumber: '',
    model: '',
    brand: '',
    terminalId: '',
    merchantId: '',
    bankName: '',
    commissionRate: 0,
    isActive: true,
    isOnline: true,
    location: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    installationDate: '',
    nextMaintenanceDate: '',
    dailyTransactionLimit: 0,
    createdUserId: '',
    branchCode: '',
    companyCode: '',
    ipAddress: '',
    connectionType: 'ETHERNET',
    status: 'ACTIVE'
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Initialize form data when modal opens
  useEffect(() => {
    if (open && initialData) {
      setFormData({
        posCode: initialData.posCode,
        posName: initialData.posName,
        serialNumber: initialData.serialNumber,
        model: initialData.model,
        brand: initialData.brand,
        terminalId: initialData.terminalId,
        merchantId: initialData.merchantId,
        bankName: initialData.bankName,
        commissionRate: initialData.commissionRate,
        isActive: initialData.isActive,
        isOnline: initialData.isOnline,
        location: initialData.location,
        contactPerson: initialData.contactPerson,
        contactPhone: initialData.contactPhone,
        contactEmail: initialData.contactEmail,
        installationDate: initialData.installationDate,
        nextMaintenanceDate: initialData.nextMaintenanceDate,
        dailyTransactionLimit: initialData.dailyTransactionLimit,
        createdUserId: initialData.createdUserId,
        branchCode: initialData.branchCode,
        companyCode: initialData.companyCode,
        ipAddress: initialData.ipAddress || '',
        connectionType: initialData.connectionType,
        status: initialData.status
      });
    } else if (open && !initialData) {
      // Reset form for new card
      setFormData({
        posCode: '',
        posName: '',
        serialNumber: '',
        model: '',
        brand: '',
        terminalId: '',
        merchantId: '',
        bankName: '',
        commissionRate: 0,
        isActive: true,
        isOnline: true,
        location: '',
        contactPerson: '',
        contactPhone: '',
        contactEmail: '',
        installationDate: '',
        nextMaintenanceDate: '',
        dailyTransactionLimit: 0,
        createdUserId: '',
        branchCode: '',
        companyCode: '',
        ipAddress: '',
        connectionType: 'ETHERNET',
        status: 'ACTIVE'
      });
    }
    setFormErrors({});
  }, [open, initialData]);

  // Update form errors when external errors change
  useEffect(() => {
    if (errors) {
      setFormErrors(errors);
    }
  }, [errors]);

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!formData.posCode.trim()) errors.posCode = 'POS kodu gereklidir';
    if (!formData.posName.trim()) errors.posName = 'POS adı gereklidir';
    if (!formData.serialNumber.trim()) errors.serialNumber = 'Seri numarası gereklidir';
    if (!formData.model.trim()) errors.model = 'Model gereklidir';
    if (!formData.brand.trim()) errors.brand = 'Marka gereklidir';
    if (!formData.terminalId.trim()) errors.terminalId = 'Terminal ID gereklidir';
    if (!formData.merchantId.trim()) errors.merchantId = 'Merchant ID gereklidir';
    if (!formData.bankName.trim()) errors.bankName = 'Banka adı gereklidir';
    if (!formData.location.trim()) errors.location = 'Konum gereklidir';
    if (!formData.contactPerson.trim()) errors.contactPerson = 'İletişim kişisi gereklidir';
    if (!formData.contactPhone.trim()) errors.contactPhone = 'İletişim telefonu gereklidir';
    if (!formData.installationDate.trim()) errors.installationDate = 'Kurulum tarihi gereklidir';
    if (!formData.nextMaintenanceDate.trim()) errors.nextMaintenanceDate = 'Sonraki bakım tarihi gereklidir';
    if (!formData.createdUserId.trim()) errors.createdUserId = 'Oluşturan kullanıcı ID gereklidir';
    if (!formData.branchCode.trim()) errors.branchCode = 'Şube kodu gereklidir';
    if (!formData.companyCode.trim()) errors.companyCode = 'Şirket kodu gereklidir';

    // Validate commission rate
    if (formData.commissionRate < 0 || formData.commissionRate > 100) {
      errors.commissionRate = 'Komisyon oranı 0-100 arasında olmalıdır';
    }

    // Validate daily transaction limit
    if (formData.dailyTransactionLimit < 0) {
      errors.dailyTransactionLimit = 'Günlük işlem limiti negatif olamaz';
    }

    // Validate email format
    if (formData.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      errors.contactEmail = 'Geçerli bir e-posta adresi giriniz';
    }

    // Validate phone format
    if (formData.contactPhone && !/^[+]?[0-9\s\-()]{10,}$/.test(formData.contactPhone)) {
      errors.contactPhone = 'Geçerli bir telefon numarası giriniz';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleClose = () => {
    setFormErrors({});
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
        aria-label="Kapat"
      />

      {/* Slide Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <form onSubmit={handleSubmit} className="h-full flex flex-col">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'POS Kartı Düzenle' : 'Yeni POS Kartı Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'POS kartı bilgilerini güncelleyin' : 'Yeni POS kartı oluşturun'}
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

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ height: 'calc(100vh - 140px)' }}>
            {/* POS Information */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <CreditCard className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">POS Bilgileri</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    POS Kodu *
                  </label>
                  <input
                    type="text"
                    value={formData.posCode}
                    onChange={(e) => setFormData({ ...formData, posCode: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.posCode ? 'border-red-300' : ''
                    }`}
                    placeholder="POS001"
                  />
                  {formErrors.posCode && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.posCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    POS Adı *
                  </label>
                  <input
                    type="text"
                    value={formData.posName}
                    onChange={(e) => setFormData({ ...formData, posName: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.posName ? 'border-red-300' : ''
                    }`}
                    placeholder="Ana Kasa POS Terminali"
                  />
                  {formErrors.posName && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.posName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Seri Numarası *
                  </label>
                  <input
                    type="text"
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.serialNumber ? 'border-red-300' : ''
                    }`}
                    placeholder="SN123456789"
                  />
                  {formErrors.serialNumber && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.serialNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Model *
                  </label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.model ? 'border-red-300' : ''
                    }`}
                    placeholder="VX520"
                  />
                  {formErrors.model && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.model}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Marka *
                  </label>
                  <select
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.brand ? 'border-red-300' : ''
                    }`}
                  >
                    <option value="">Marka Seçin</option>
                    <option value="Verifone">Verifone</option>
                    <option value="Ingenico">Ingenico</option>
                    <option value="PAX">PAX</option>
                  </select>
                  {formErrors.brand && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.brand}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Terminal ID *
                  </label>
                  <input
                    type="text"
                    value={formData.terminalId}
                    onChange={(e) => setFormData({ ...formData, terminalId: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.terminalId ? 'border-red-300' : ''
                    }`}
                    placeholder="T001234567"
                  />
                  {formErrors.terminalId && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.terminalId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Merchant ID *
                  </label>
                  <input
                    type="text"
                    value={formData.merchantId}
                    onChange={(e) => setFormData({ ...formData, merchantId: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.merchantId ? 'border-red-300' : ''
                    }`}
                    placeholder="M987654321"
                  />
                  {formErrors.merchantId && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.merchantId}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Bank and Commission */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Building2 className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Banka ve Komisyon</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Banka Adı *
                  </label>
                  <select
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.bankName ? 'border-red-300' : ''
                    }`}
                  >
                    <option value="">Banka Seçin</option>
                    <option value="Türkiye İş Bankası">Türkiye İş Bankası</option>
                    <option value="Garanti BBVA">Garanti BBVA</option>
                    <option value="Yapı Kredi Bankası">Yapı Kredi Bankası</option>
                    <option value="Akbank">Akbank</option>
                    <option value="Ziraat Bankası">Ziraat Bankası</option>
                    <option value="Vakıfbank">Vakıfbank</option>
                  </select>
                  {formErrors.bankName && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.bankName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Komisyon Oranı (%) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.commissionRate}
                    onChange={(e) => setFormData({ ...formData, commissionRate: parseFloat(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.commissionRate ? 'border-red-300' : ''
                    }`}
                    placeholder="2.5"
                  />
                  {formErrors.commissionRate && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.commissionRate}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Connection and Status */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <WifiIcon className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Bağlantı ve Durum</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bağlantı Tipi
                  </label>
                                     <select
                     value={formData.connectionType}
                     onChange={(e) => setFormData({ ...formData, connectionType: e.target.value as 'ETHERNET' | 'WIFI' | 'GPRS' | 'DIAL_UP' })}
                     className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                   >
                     <option value="ETHERNET">Ethernet</option>
                     <option value="WIFI">Wi-Fi</option>
                     <option value="GPRS">GPRS</option>
                     <option value="DIAL_UP">Dial-Up</option>
                   </select>
                 </div>

                 <div>
                   <label className="block text-xs font-medium text-gray-700 mb-1">
                     Durum
                   </label>
                   <select
                     value={formData.status}
                     onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR' })}
                     className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                   >
                     <option value="ACTIVE">Aktif</option>
                     <option value="INACTIVE">Pasif</option>
                     <option value="MAINTENANCE">Bakımda</option>
                     <option value="ERROR">Hatalı</option>
                   </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    IP Adresi
                  </label>
                  <input
                    type="text"
                    value={formData.ipAddress}
                    onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                    placeholder="192.168.1.101"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Günlük İşlem Limit
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.dailyTransactionLimit}
                    onChange={(e) => setFormData({ ...formData, dailyTransactionLimit: parseInt(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.dailyTransactionLimit ? 'border-red-300' : ''
                    }`}
                    placeholder="50000"
                  />
                  {formErrors.dailyTransactionLimit && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.dailyTransactionLimit}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-xs text-gray-700">Aktif</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isOnline}
                    onChange={(e) => setFormData({ ...formData, isOnline: e.target.checked })}
                    className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-xs text-gray-700">Çevrimiçi</span>
                </label>
              </div>
            </div>

            {/* Location and Contact */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <MapPin className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Konum ve İletişim</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Konum *
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.location ? 'border-red-300' : ''
                    }`}
                    placeholder="Ana Kasa - Zemin Kat"
                  />
                  {formErrors.location && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.location}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    İletişim Kişisi *
                  </label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.contactPerson ? 'border-red-300' : ''
                    }`}
                    placeholder="Ahmet Yılmaz"
                  />
                  {formErrors.contactPerson && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.contactPerson}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    İletişim Telefonu *
                  </label>
                  <input
                    type="tel"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.contactPhone ? 'border-red-300' : ''
                    }`}
                    placeholder="+90 532 123 4567"
                  />
                  {formErrors.contactPhone && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.contactPhone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    E-posta
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.contactEmail ? 'border-red-300' : ''
                    }`}
                    placeholder="ahmet.yilmaz@sirket.com"
                  />
                  {formErrors.contactEmail && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.contactEmail}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Calendar className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Tarihler</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Kurulum Tarihi *
                  </label>
                  <input
                    type="date"
                    value={formData.installationDate}
                    onChange={(e) => setFormData({ ...formData, installationDate: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.installationDate ? 'border-red-300' : ''
                    }`}
                  />
                  {formErrors.installationDate && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.installationDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Sonraki Bakım Tarihi *
                  </label>
                  <input
                    type="date"
                    value={formData.nextMaintenanceDate}
                    onChange={(e) => setFormData({ ...formData, nextMaintenanceDate: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.nextMaintenanceDate ? 'border-red-300' : ''
                    }`}
                  />
                  {formErrors.nextMaintenanceDate && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.nextMaintenanceDate}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Organization */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Users className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Organizasyon</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Oluşturan Kullanıcı ID *
                  </label>
                  <input
                    type="text"
                    value={formData.createdUserId}
                    onChange={(e) => setFormData({ ...formData, createdUserId: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.createdUserId ? 'border-red-300' : ''
                    }`}
                    placeholder="user-001"
                  />
                  {formErrors.createdUserId && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.createdUserId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Şube Kodu *
                  </label>
                  <input
                    type="text"
                    value={formData.branchCode}
                    onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.branchCode ? 'border-red-300' : ''
                    }`}
                    placeholder="001"
                  />
                  {formErrors.branchCode && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.branchCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Şirket Kodu *
                  </label>
                  <input
                    type="text"
                    value={formData.companyCode}
                    onChange={(e) => setFormData({ ...formData, companyCode: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.companyCode ? 'border-red-300' : ''
                    }`}
                    placeholder="001"
                  />
                  {formErrors.companyCode && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.companyCode}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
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
        </form>
      </div>
    </>
  );
};

export default PosCardModal;
