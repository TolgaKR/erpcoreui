import React, { useState } from 'react';
import { 
  X, User, Phone, Briefcase, Save, 
  UserCheck, UserX, CreditCard as BankIcon,
  Shield
} from 'lucide-react';

// TypeScript Interfaces
interface PersonelCardResponse {
  id: string;
  personelNo: string;
  tcKimlikNo: string;
  ad: string;
  soyad: string;
  unvan: string;
  departman: string;
  pozisyon: string;
  maas: number;
  iseBaslamaTarihi: string;
  dogumTarihi: string;
  cinsiyet: 'ERKEK' | 'KADIN';
  medeniDurum: 'EVLI' | 'BEKAR' | 'BOSANMIS';
  telefon: string;
  email: string;
  adres: string;
  sehir: string;
  ulke: string;
  bankaBilgileri: {
    bankaAdi: string;
    subeKodu: string;
    hesapNo: string;
    iban: string;
  };
  sosyalGuvenlik: {
    sgkNo: string;
    vergiNo: string;
    vergiDairesi: string;
  };
  isActive: boolean;
  branchCode: string;
  companyCode: string;
  createdUserId: string;
  createdAt: string;
  updatedAt?: string;
}

interface PersonelFormData {
  personelNo: string;
  tcKimlikNo: string;
  ad: string;
  soyad: string;
  unvan: string;
  departman: string;
  pozisyon: string;
  maas: number;
  iseBaslamaTarihi: string;
  dogumTarihi: string;
  cinsiyet: 'ERKEK' | 'KADIN';
  medeniDurum: 'EVLI' | 'BEKAR' | 'BOSANMIS';
  telefon: string;
  email: string;
  adres: string;
  sehir: string;
  ulke: string;
  bankaBilgileri: {
    bankaAdi: string;
    subeKodu: string;
    hesapNo: string;
    iban: string;
  };
  sosyalGuvenlik: {
    sgkNo: string;
    vergiNo: string;
    vergiDairesi: string;
  };
  isActive: boolean;
  branchCode: string;
  companyCode: string;
  createdUserId: string;
}

interface PersonelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: PersonelFormData) => Promise<void>;
  editingPersonel: PersonelCardResponse | null;
  formData: PersonelFormData;
  setFormData: (data: PersonelFormData) => void;
  formErrors: { [key: string]: string };
}

const PersonelModal: React.FC<PersonelModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingPersonel,
  formData,
  setFormData,
  formErrors
}) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
        aria-label="Kapat"
      />
      
      {/* Slide Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-4xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <User className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingPersonel ? 'Personel Düzenle' : 'Yeni Personel Ekle'}
                </h3>
                <p className="text-sm text-gray-500">
                  {editingPersonel ? 'Personel bilgilerini güncelleyin' : 'Yeni personel oluşturun'}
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
        <div className="p-6 space-y-6" style={{ height: 'calc(100vh - 140px)', overflowY: 'auto' }}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-4">
                <User className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Kişisel Bilgiler</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Personel No</label>
                  <input
                    type="text"
                    value={formData.personelNo}
                    onChange={(e) => setFormData({...formData, personelNo: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.personelNo ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="P001"
                  />
                  {formErrors.personelNo && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.personelNo}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">TC Kimlik No</label>
                  <input
                    type="text"
                    value={formData.tcKimlikNo}
                    onChange={(e) => setFormData({...formData, tcKimlikNo: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.tcKimlikNo ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="12345678901"
                    maxLength={11}
                  />
                  {formErrors.tcKimlikNo && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.tcKimlikNo}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ad</label>
                  <input
                    type="text"
                    value={formData.ad}
                    onChange={(e) => setFormData({...formData, ad: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.ad ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="Ahmet"
                  />
                  {formErrors.ad && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.ad}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Soyad</label>
                  <input
                    type="text"
                    value={formData.soyad}
                    onChange={(e) => setFormData({...formData, soyad: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.soyad ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="Yılmaz"
                  />
                  {formErrors.soyad && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.soyad}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Cinsiyet</label>
                  <select
                    value={formData.cinsiyet}
                    onChange={(e) => setFormData({...formData, cinsiyet: e.target.value as 'ERKEK' | 'KADIN'})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  >
                    <option value="ERKEK">Erkek</option>
                    <option value="KADIN">Kadın</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Medeni Durum</label>
                  <select
                    value={formData.medeniDurum}
                    onChange={(e) => setFormData({...formData, medeniDurum: e.target.value as 'EVLI' | 'BEKAR' | 'BOSANMIS'})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  >
                    <option value="BEKAR">Bekar</option>
                    <option value="EVLI">Evli</option>
                    <option value="BOSANMIS">Boşanmış</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Doğum Tarihi</label>
                  <input
                    type="date"
                    value={formData.dogumTarihi}
                    onChange={(e) => setFormData({...formData, dogumTarihi: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">İşe Başlama Tarihi</label>
                  <input
                    type="date"
                    value={formData.iseBaslamaTarihi}
                    onChange={(e) => setFormData({...formData, iseBaslamaTarihi: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
              </div>
            </div>

            {/* Work Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-4">
                <Briefcase className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">İş Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ünvan</label>
                  <input
                    type="text"
                    value={formData.unvan}
                    onChange={(e) => setFormData({...formData, unvan: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="Yazılım Geliştirici"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Departman</label>
                  <select
                    value={formData.departman}
                    onChange={(e) => setFormData({...formData, departman: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.departman ? 'border-red-300' : 'border-gray-200'
                    }`}
                  >
                    <option value="">Departman Seçin</option>
                    <option value="Bilgi İşlem">Bilgi İşlem</option>
                    <option value="Muhasebe">Muhasebe</option>
                    <option value="İnsan Kaynakları">İnsan Kaynakları</option>
                    <option value="Pazarlama">Pazarlama</option>
                    <option value="Satış">Satış</option>
                  </select>
                  {formErrors.departman && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.departman}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Pozisyon</label>
                  <input
                    type="text"
                    value={formData.pozisyon}
                    onChange={(e) => setFormData({...formData, pozisyon: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.pozisyon ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="Senior Developer"
                  />
                  {formErrors.pozisyon && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.pozisyon}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Maaş (₺)</label>
                  <input
                    type="number"
                    value={formData.maas}
                    onChange={(e) => setFormData({...formData, maas: Number(e.target.value)})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="25000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Şube Kodu</label>
                  <input
                    type="text"
                    value={formData.branchCode}
                    onChange={(e) => setFormData({...formData, branchCode: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.branchCode ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="001"
                  />
                  {formErrors.branchCode && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.branchCode}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Şirket Kodu</label>
                  <input
                    type="text"
                    value={formData.companyCode}
                    onChange={(e) => setFormData({...formData, companyCode: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.companyCode ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="001"
                  />
                  {formErrors.companyCode && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.companyCode}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-4">
                <Phone className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">İletişim Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Telefon</label>
                  <input
                    type="tel"
                    value={formData.telefon}
                    onChange={(e) => setFormData({...formData, telefon: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.telefon ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="+90 532 123 4567"
                  />
                  {formErrors.telefon && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.telefon}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">E-posta</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 ${
                      formErrors.email ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="ornek@company.com"
                  />
                  {formErrors.email && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.email}</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Adres</label>
                  <textarea
                    value={formData.adres}
                    onChange={(e) => setFormData({...formData, adres: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    rows={3}
                    placeholder="Mahalle, Sokak No: X/XX"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Şehir</label>
                  <input
                    type="text"
                    value={formData.sehir}
                    onChange={(e) => setFormData({...formData, sehir: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="Ankara"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ülke</label>
                  <input
                    type="text"
                    value={formData.ulke}
                    onChange={(e) => setFormData({...formData, ulke: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="Türkiye"
                  />
                </div>
              </div>
            </div>

            {/* Bank Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-4">
                <BankIcon className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Banka Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Banka Adı</label>
                  <input
                    type="text"
                    value={formData.bankaBilgileri.bankaAdi}
                    onChange={(e) => setFormData({
                      ...formData, 
                      bankaBilgileri: {...formData.bankaBilgileri, bankaAdi: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="Ziraat Bankası"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Şube Kodu</label>
                  <input
                    type="text"
                    value={formData.bankaBilgileri.subeKodu}
                    onChange={(e) => setFormData({
                      ...formData, 
                      bankaBilgileri: {...formData.bankaBilgileri, subeKodu: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="1234"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Hesap No</label>
                  <input
                    type="text"
                    value={formData.bankaBilgileri.hesapNo}
                    onChange={(e) => setFormData({
                      ...formData, 
                      bankaBilgileri: {...formData.bankaBilgileri, hesapNo: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="12345678"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">IBAN</label>
                  <input
                    type="text"
                    value={formData.bankaBilgileri.iban}
                    onChange={(e) => setFormData({
                      ...formData, 
                      bankaBilgileri: {...formData.bankaBilgileri, iban: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="TR12 0001 2345 6789 0123 45"
                  />
                </div>
              </div>
            </div>

            {/* Social Security Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-4">
                <Shield className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Sosyal Güvenlik Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">SGK No</label>
                  <input
                    type="text"
                    value={formData.sosyalGuvenlik.sgkNo}
                    onChange={(e) => setFormData({
                      ...formData, 
                      sosyalGuvenlik: {...formData.sosyalGuvenlik, sgkNo: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="123456789"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Vergi No</label>
                  <input
                    type="text"
                    value={formData.sosyalGuvenlik.vergiNo}
                    onChange={(e) => setFormData({
                      ...formData, 
                      sosyalGuvenlik: {...formData.sosyalGuvenlik, vergiNo: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="1234567890"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Vergi Dairesi</label>
                  <input
                    type="text"
                    value={formData.sosyalGuvenlik.vergiDairesi}
                    onChange={(e) => setFormData({
                      ...formData, 
                      sosyalGuvenlik: {...formData.sosyalGuvenlik, vergiDairesi: e.target.value}
                    })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="Çankaya VD"
                  />
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-4">
                {formData.isActive ? (
                  <UserCheck className="w-4 h-4 text-green-600" />
                ) : (
                  <UserX className="w-4 h-4 text-red-600" />
                )}
                <h4 className="text-sm font-medium text-gray-900">Durum</h4>
              </div>
              <div className="flex items-center space-x-3">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                    className="rounded border-gray-300 text-slate-600 focus:ring-slate-500"
                  />
                  <span className="text-xs text-gray-700">Aktif Personel</span>
                </label>
              </div>
            </div>
          </form>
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
              onClick={handleSubmit}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              {loading && (
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
              )}
              <Save className="w-3 h-3 mr-1" />
              {editingPersonel ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PersonelModal;