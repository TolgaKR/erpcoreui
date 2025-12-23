import React, { useState, useEffect, useCallback } from 'react';
import { 
  Save, Settings, AlertCircle, CheckCircle, Warehouse, Wallet, User, Printer, CreditCard
} from 'lucide-react';
import { 
  saveQuickSaleSettings, 
  getQuickSaleSettings
} from '../../services/quickSaleSettingService';
import { getBranchesByCompanyId } from '../../services/branchService';
import { WarehouseService } from '../../services/warehouseService';
import { CashService } from '../../services/cashService';
import { BankAccountService } from '../../services/bankAccountService';
import { AccountService } from '../../services/accountService';
import { QuickSaleSettingRequestDto, QuickSaleSettingResponseDto } from '../../types/quickSaleSetting';
import { BranchResponseDto } from '../../types/branch';
import { WarehouseResponseDto } from '../../types/warehouse';
import { CashResponseDto } from '../../types/cash';
import { BankAccountResponseDto } from '../../types/bankAccount';
import { AccountResponseDto } from '../../types/account';
import { useAuth } from '../../context';
import SearchableSelect from '../../components/form/SearchableSelect';

interface FormErrors {
  [key: string]: string;
}

const QuickSaleSettingsPage: React.FC = () => {
  const [formData, setFormData] = useState<QuickSaleSettingRequestDto>({
    companyId: '',
    branchId: '',
    defaultWarehouseId: undefined,
    defaultCashId: undefined,
    defaultBankAccountId: undefined,
    defaultAccountId: undefined,
    autoPrint: false,
  });

  const [branches, setBranches] = useState<BranchResponseDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [cashes, setCashes] = useState<CashResponseDto[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponseDto[]>([]);
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [currentSettings, setCurrentSettings] = useState<QuickSaleSettingResponseDto | null>(null);

  const { user } = useAuth();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchSettings = useCallback(async () => {
    if (!formData.companyId || !formData.branchId) return;

    setIsLoading(true);
    try {
      const result = await getQuickSaleSettings(formData.companyId, formData.branchId);
      
      if (result.ok && result.data) {
        setCurrentSettings(result.data);
        setFormData(prev => ({
          ...prev,
          defaultWarehouseId: result.data.defaultWarehouseId,
          defaultCashId: result.data.defaultCashId,
          defaultBankAccountId: result.data.defaultBankAccountId,
          defaultAccountId: result.data.defaultAccountId,
          autoPrint: result.data.autoPrint || false,
        }));
        showNotification('success', 'Ayarlar yüklendi');
      } else {
        // Ayar yoksa boş form
        setFormData(prev => ({
          ...prev,
          defaultWarehouseId: undefined,
          defaultCashId: undefined,
          defaultBankAccountId: undefined,
          defaultAccountId: undefined,
          autoPrint: false,
        }));
      }
    } catch (error) {
      console.error('Ayar fetch hatası:', error);
      showNotification('error', 'Ayarlar yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [formData.companyId, formData.branchId, showNotification]);

  const fetchBranches = useCallback(async () => {
    if (!user?.companyId) return;
    
    try {
      const result = await getBranchesByCompanyId(user.companyId);
      if (result.ok && result.data) {
        const activeBranches = result.data.filter((b: BranchResponseDto) => b.isActive);
        setBranches(activeBranches);
      }
    } catch (error) {
      console.error('Şube fetch hatası:', error);
      showNotification('error', 'Şubeler yüklenirken hata oluştu');
    }
  }, [user?.companyId, showNotification]);

  const fetchWarehouses = useCallback(async () => {
    if (!formData.companyId) return;
    
    try {
      const data = await WarehouseService.getAllWarehousesByCompany(formData.companyId);
      setWarehouses(data.filter(w => w.isActive));
    } catch (error) {
      console.error('Depo fetch hatası:', error);
    }
  }, [formData.companyId]);

  const fetchCashes = useCallback(async () => {
    if (!formData.companyId) return;
    
    try {
      // Tüm şirkete ait kasaları getir
      const allData = await CashService.getAllCashCardsByCompany(formData.companyId);
      setCashes(allData.filter(c => c.isActive));
    } catch (error) {
      console.error('Kasa fetch hatası:', error);
    }
  }, [formData.companyId]);

  const fetchBankAccounts = useCallback(async () => {
    if (!formData.companyId) return;
    
    try {
      // Tüm şirkete ait banka hesaplarını getir
      const allData = await BankAccountService.getAllBankAccountsByCompany(formData.companyId);
      setBankAccounts(allData.filter(b => b.isActive));
    } catch (error) {
      console.error('Banka hesabı fetch hatası:', error);
    }
  }, [formData.companyId]);

  const fetchAccounts = useCallback(async () => {
    if (!formData.companyId) return;
    
    try {
      // Tüm şirkete ait cari hesapları getir
      const allData = await AccountService.getAllAccountsByCompany(formData.companyId);
      setAccounts(allData.filter(a => a.isActive));
    } catch (error) {
      console.error('Cari fetch hatası:', error);
    }
  }, [formData.companyId]);

  // İlk yükleme: CompanyId'yi token'dan al ve branch'ları getir
  useEffect(() => {
    if (user?.companyId) {
      setFormData(prev => ({ ...prev, companyId: user.companyId }));
      fetchBranches();
    }
  }, [user?.companyId, fetchBranches]);

  // CompanyId olunca hemen depo/kasa/banka/cari listelerini getir
  useEffect(() => {
    if (formData.companyId) {
      fetchWarehouses();
      fetchCashes();
      fetchBankAccounts();
      fetchAccounts();
    }
  }, [formData.companyId, fetchWarehouses, fetchCashes, fetchBankAccounts, fetchAccounts]);

  // Branch seçilince ayarları getir
  useEffect(() => {
    if (formData.companyId && formData.branchId) {
      fetchSettings();
    }
  }, [formData.companyId, formData.branchId, fetchSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFormErrors({});
    
    try {
      const result = await saveQuickSaleSettings(formData, user?.companyId, user?.id);

      if (result.ok) {
        showNotification('success', 'Ayarlar kaydedildi');
        fetchSettings();
      } else {
        showNotification('error', result.message || 'Kayıt başarısız');
      }
    } catch (error) {
      console.error('Ayar kayıt hatası:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 mr-2" />
              )}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-slate-100 rounded-lg">
              <Settings className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Hızlı Satış Ayarları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Perakende satış için varsayılan ayarları düzenleyin</p>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-medium mb-1">⚠️ Önemli: Terminal Bazlı Ayarlar</p>
              <p className="mb-2">
                <strong>Klovo ERP'de artık Terminal bazlı ayarlar kullanılıyor!</strong> 
                Buradaki genel ayarlar sadece <strong>fallback (yedek)</strong> olarak kullanılır.
              </p>
              <p className="mb-2">
                Her terminal (kasa) kendi depo, kasa ve POS ayarlarına sahiptir. 
                <strong>Terminal Yönetimi</strong> sayfasından terminallerinizi tanımlayın.
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li><strong>Öncelik Sırası:</strong> Terminal Ayarları → Genel Ayarlar</li>
                <li><strong>Varsayılan Müşteri:</strong> Peşin satışlar için genel cari hesap (tüm terminaller için ortak)</li>
                <li><strong>Otomatik Yazdırma:</strong> Tüm terminaller için geçerli</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Settings Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Şube Seçimi */}
          <div className="bg-white rounded border p-4">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-1.5 bg-indigo-100 rounded-lg">
                <Settings className="w-4 h-4 text-indigo-600" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">Şube Seçimi</h4>
            </div>
            
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Ayarları yapılandırmak istediğiniz şubeyi seçin <span className="text-red-500">*</span>
              </label>
              <SearchableSelect
                options={branches.map(b => ({ 
                  value: b.branchId, 
                  label: `${b.branchCode} - ${b.branchName}` 
                }))}
                value={formData.branchId || ''}
                onChange={(val) => {
                  setFormData(prev => ({ 
                    ...prev, 
                    branchId: val || '',
                    defaultWarehouseId: undefined,
                    defaultCashId: undefined,
                    defaultBankAccountId: undefined,
                    defaultAccountId: undefined,
                  }));
                }}
                placeholder={branches.length > 0 ? "Şube Seçiniz" : "Şubeler yükleniyor..."}
                helperText={branches.length > 0 ? `${branches.length} şube bulundu - Aramak için yazmaya başlayın` : undefined}
                disabled={branches.length === 0}
              />
              
              {branches.length === 0 && user?.companyId && (
                <p className="text-xs text-amber-600 mt-2 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Şirketinize ait aktif şube bulunamadı
                </p>
              )}
              
              {!user?.companyId && (
                <p className="text-xs text-red-600 mt-2 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Oturum bilgisi alınamadı, lütfen tekrar giriş yapın
                </p>
              )}
            </div>
          </div>

          {/* Varsayılan Depo */}
          <div className="bg-white rounded border p-4">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Warehouse className="w-4 h-4 text-slate-600" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">Varsayılan Depo</h4>
            </div>
            
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Stokların düşeceği depo
              </label>
              <SearchableSelect
                options={warehouses.map(w => ({ 
                  value: w.warehouseId, 
                  label: `${w.warehouseCode} - ${w.warehouseName}` 
                }))}
                value={formData.defaultWarehouseId || ''}
                onChange={val => setFormData(prev => ({ ...prev, defaultWarehouseId: val || undefined }))}
                placeholder="Depo Seçiniz"
                helperText={warehouses.length > 0 ? `${warehouses.length} depo listelendi` : undefined}
              />
              {currentSettings?.defaultWarehouseName && (
                <p className="text-xs text-gray-500">
                  Mevcut: {currentSettings.defaultWarehouseName}
                </p>
              )}
            </div>
          </div>

          {/* Varsayılan Kasa */}
          <div className="bg-white rounded border p-4">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Wallet className="w-4 h-4 text-slate-600" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">Varsayılan Kasa (Nakit Ödemeler)</h4>
            </div>
            
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Nakit tahsilatların gireceği kasa
              </label>
              <SearchableSelect
                options={cashes.map(c => ({ 
                  value: c.cashId, 
                  label: `${c.cashCode} - ${c.cashName}` 
                }))}
                value={formData.defaultCashId || ''}
                onChange={val => setFormData(prev => ({ ...prev, defaultCashId: val || undefined }))}
                placeholder="Kasa Seçiniz"
                helperText={cashes.length > 0 ? `${cashes.length} kasa listelendi` : undefined}
              />
              {currentSettings?.defaultCashName && (
                <p className="text-xs text-gray-500">
                  Mevcut: {currentSettings.defaultCashName}
                </p>
              )}
            </div>
          </div>

          {/* Varsayılan Banka/POS */}
          <div className="bg-white rounded border p-4">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-1.5 bg-emerald-100 rounded-lg">
                <CreditCard className="w-4 h-4 text-emerald-600" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">Varsayılan Banka/POS (Kredi Kartı)</h4>
            </div>
            
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Kredi kartı tahsilatların gireceği banka hesabı (POS)
              </label>
              <SearchableSelect
                options={bankAccounts.map(b => ({ 
                  value: b.bankAccountId, 
                  label: `${b.bankAccountCode} - ${b.bankaccountName} (${b.bankName})` 
                }))}
                value={formData.defaultBankAccountId || ''}
                onChange={val => setFormData(prev => ({ ...prev, defaultBankAccountId: val || undefined }))}
                placeholder="Banka/POS Hesabı Seçiniz"
                helperText={bankAccounts.length > 0 ? `${bankAccounts.length} banka hesabı listelendi` : undefined}
              />
              {currentSettings?.defaultBankAccountName && (
                <p className="text-xs text-gray-500">
                  Mevcut: {currentSettings.defaultBankAccountName}
                </p>
              )}
            </div>
          </div>

          {/* Varsayılan Müşteri */}
          <div className="bg-white rounded border p-4">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <User className="w-4 h-4 text-slate-600" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">Varsayılan Müşteri (Peşin Satış)</h4>
            </div>
            
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Peşin satışlar için genel cari hesap
              </label>
              <SearchableSelect
                options={accounts.map(a => ({ 
                  value: a.accountId, 
                  label: `${a.accountCode} - ${a.accountName}` 
                }))}
                value={formData.defaultAccountId || ''}
                onChange={val => setFormData(prev => ({ ...prev, defaultAccountId: val || undefined }))}
                placeholder="Cari Seçiniz"
                helperText={accounts.length > 0 ? `${accounts.length} cari hesap listelendi` : undefined}
              />
              {currentSettings?.defaultAccountName && (
                <p className="text-xs text-gray-500">
                  Mevcut: {currentSettings.defaultAccountName}
                </p>
              )}
            </div>
          </div>

          {/* Otomatik Yazdırma */}
          <div className="bg-white rounded border p-4">
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Printer className="w-4 h-4 text-slate-600" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900">Otomatik Yazdırma</h4>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.autoPrint || false}
                onChange={(e) => setFormData(prev => ({ ...prev, autoPrint: e.target.checked }))}
                className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
              />
              <label className="text-sm text-gray-700">
                İşlem tamamlandığında otomatik olarak fiş yazdır
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="bg-white rounded border p-4">
            <button
              type="submit"
              disabled={isLoading || !formData.branchId}
              className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-white bg-slate-600 border border-transparent rounded-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Ayarları Kaydet
                </>
              )}
            </button>
            {!formData.branchId && (
              <p className="text-xs text-center text-gray-500 mt-2">
                Kaydetmek için şube seçimi yapmalısınız
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickSaleSettingsPage;

