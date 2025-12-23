import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, AlertCircle, Monitor } from 'lucide-react';
import { 
  createTerminal,
  updateTerminal
} from '../../services/posTerminalService';
import { getBranchesByCompanyId } from '../../services/branchService';
import { WarehouseService } from '../../services/warehouseService';
import { CashService } from '../../services/cashService';
import { BankAccountService } from '../../services/bankAccountService';
import { BusinessCenterService } from '../../services/businessCenterService';
import { PosTerminalRequestDto, PosTerminalResponseDto } from '../../types/posTerminal';
import { BranchResponseDto } from '../../types/branch';
import { WarehouseResponseDto } from '../../types/warehouse';
import { CashResponseDto } from '../../types/cash';
import { BankAccountResponseDto } from '../../types/bankAccount';
import { BusinessCenterResponseDto } from '../../types/businessCenter';
import { useAuth } from '../../context';
// SearchableSelect yerine native select kullanıyoruz (daha stabil)
// import SearchableSelect from '../../components/form/SearchableSelect';

interface PosTerminalModalProps {
  terminal: PosTerminalResponseDto | null;
  onClose: () => void;
}

const PosTerminalModal: React.FC<PosTerminalModalProps> = ({ terminal, onClose }) => {
  const [formData, setFormData] = useState<PosTerminalRequestDto>({
    companyId: '',
    branchId: '',
    terminalName: '',
    defaultCashId: '',
    defaultBankId: '',
    defaultWarehouseId: '',
    businessCenterId: undefined,
    isActive: true,
  });

  const [branches, setBranches] = useState<BranchResponseDto[]>([]);
  const [businessCenters, setBusinessCenters] = useState<BusinessCenterResponseDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponseDto[]>([]);
  const [cashes, setCashes] = useState<CashResponseDto[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  const { user } = useAuth();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // İlk yükleme: Düzenleme modunda veriyi doldur
  useEffect(() => {
    console.log('🔄 Modal açıldı:', { terminal: !!terminal, userId: user?.id });
    
    if (terminal) {
      console.log('📝 Düzenleme modu - Terminal bilgileri yükleniyor:', {
        companyId: terminal.companyId,
        branchId: terminal.branchId,
        terminalName: terminal.terminalName,
        warehouse: terminal.defaultWarehouseId,
        cash: terminal.defaultCashId,
        bank: terminal.defaultBankId,
      });
      
      // 🔧 CRITICAL FIX: Backend'den companyId/branchId gelmezse user'dan al
      const resolvedCompanyId = terminal.companyId || user?.companyId || '';
      const resolvedBranchId = terminal.branchId || user?.branchId || '';
      
      if (!terminal.companyId || !terminal.branchId) {
        console.warn('⚠️ Backend\'den companyId/branchId eksik! User context\'inden alınıyor:', {
          terminal_companyId: terminal.companyId,
          terminal_branchId: terminal.branchId,
          user_companyId: user?.companyId,
          user_branchId: user?.branchId,
          resolved_companyId: resolvedCompanyId,
          resolved_branchId: resolvedBranchId,
        });
      }

      console.log('📥 Terminal düzenleme verileri yüklendi:', {
        warehouseId: terminal.defaultWarehouseId,
        cashId: terminal.defaultCashId,
        bankId: terminal.defaultBankId,
      });
      
      setFormData({
        companyId: resolvedCompanyId,
        branchId: resolvedBranchId,
        terminalName: terminal.terminalName,
        defaultCashId: terminal.defaultCashId || '',
        defaultBankId: terminal.defaultBankId || '',
        defaultWarehouseId: terminal.defaultWarehouseId || '',
        businessCenterId: terminal.businessCenterId,
        isActive: terminal.isActive ?? true,
      });
    } else if (user?.companyId) {
      console.log('✨ Yeni terminal modu - User companyId kullanılıyor:', user.companyId);
      setFormData(prev => ({ 
        ...prev, 
        companyId: user.companyId,
        branchId: user.branchId || '',
      }));
    }
  }, [terminal, user?.companyId, user?.branchId, user?.id]);

  // CompanyId değiştiğinde dropdown'ları yükle
  useEffect(() => {
    if (!formData.companyId) {
      console.warn('⚠️ CompanyId yok, dropdown\'lar yüklenemedi');
      return;
    }

    console.log('🚀 CompanyId set edildi, dropdown\'lar yükleniyor:', formData.companyId);

    // Şubeleri yükle
    const loadBranches = async () => {
      try {
        const result = await getBranchesByCompanyId(formData.companyId);
        if (result.ok && result.data) {
          const activeBranches = result.data.filter((b: BranchResponseDto) => b.isActive);
          setBranches(activeBranches);
          console.log('✅ Şubeler yüklendi:', activeBranches.length);
        }
      } catch (error) {
        console.error('❌ Şube fetch hatası:', error);
      }
    };

    // İş Merkezlerini yükle
    const loadBusinessCenters = async () => {
      try {
        const data = await BusinessCenterService.getAllBusinessCentersByCompany(formData.companyId);
        const activeBusinessCenters = data.filter(bc => bc.isActive);
        setBusinessCenters(activeBusinessCenters);
        console.log('✅ İş Merkezleri yüklendi:', activeBusinessCenters.length);
      } catch (error) {
        console.error('❌ İş Merkezi fetch hatası:', error);
      }
    };

    // Depoları yükle
    const loadWarehouses = async () => {
      try {
        const data = await WarehouseService.getAllWarehousesByCompany(formData.companyId);
        const activeWarehouses = data.filter(w => w.isActive);
        setWarehouses(activeWarehouses);
        console.log('✅ Depolar yüklendi:', activeWarehouses.length);
        
        // 🔍 DEBUG: Backend ne gönderiyor? (CRITICAL!)
        if (activeWarehouses.length > 0) {
          console.log('═══════════════════════════════════');
          console.log('🔍 WAREHOUSE BACKEND RAW DATA:');
          console.log('═══════════════════════════════════');
          activeWarehouses.forEach((w, i) => {
            console.log(`\nDEPO #${i + 1}:`);
            console.log('  warehouseId:', w.warehouseId);
            console.log('  warehouseCode:', w.warehouseCode);
            console.log('  warehouseName:', w.warehouseName);
            console.log('  FULL OBJECT:', w);
          });
          console.log('═══════════════════════════════════\n');
        }
      } catch (error) {
        console.error('❌ Depo fetch hatası:', error);
      }
    };

    // Kasaları yükle
    const loadCashes = async () => {
      try {
        const data = await CashService.getAllCashCardsByCompany(formData.companyId);
        const activeCashes = data.filter(c => c.isActive);
        setCashes(activeCashes);
        console.log('✅ Kasalar yüklendi:', activeCashes.length);
      } catch (error) {
        console.error('❌ Kasa fetch hatası:', error);
      }
    };

    // Banka hesaplarını yükle
    const loadBankAccounts = async () => {
      try {
        const data = await BankAccountService.getAllBankAccountsByCompany(formData.companyId);
        const activeBanks = data.filter(b => b.isActive);
        setBankAccounts(activeBanks);
        console.log('✅ Banka hesapları yüklendi:', activeBanks.length);
      } catch (error) {
        console.error('❌ Banka hesabı fetch hatası:', error);
      }
    };

    // Tüm dropdown'ları paralel yükle
    Promise.all([
      loadBranches(),
      loadBusinessCenters(),
      loadWarehouses(),
      loadCashes(),
      loadBankAccounts(),
    ]).then(() => {
      console.log('🎉 Tüm dropdown\'lar yüklendi');
    });

  }, [formData.companyId]);

  // ⚠️ VALIDATION REMOVED: İlk yükleme sanitization'ı yeterli
  // Dropdown'lardan seçim sonrası validation'a gerek yok
  // Submit-time validation zaten var

  const handleChange = (field: keyof PosTerminalRequestDto, value: string | boolean | undefined) => {
    console.log(`🔄 Form field changed: ${field} = ${value}`);
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      console.log('📝 Updated formData:', newData);
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Form submit başladı...');
    console.log('📋 Form Data:', formData);
    console.log('📊 Mevcut Dropdown Durumu:', {
      warehouses: warehouses.length,
      cashes: cashes.length,
      banks: bankAccounts.length,
    });
    
    // Validation
    if (!formData.terminalName.trim()) {
      showNotification('error', 'Terminal adı gereklidir');
      return;
    }

    if (!formData.branchId) {
      showNotification('error', 'Şube seçimi gereklidir');
      return;
    }

    if (!formData.defaultWarehouseId || formData.defaultWarehouseId === '') {
      showNotification('error', 'Varsayılan Depo seçilmelidir');
      return;
    }

    if (!formData.defaultCashId || formData.defaultCashId === '') {
      showNotification('error', 'Varsayılan Kasa seçilmelidir');
      return;
    }

    if (!formData.defaultBankId || formData.defaultBankId === '') {
      showNotification('error', 'Varsayılan Banka/POS seçilmelidir');
      return;
    }

    // 📊 Pre-Submit Logging (Backend validation'a güveniyoruz)
    console.log('📊 Pre-Submit Data:', {
      warehouseId: formData.defaultWarehouseId,
      cashId: formData.defaultCashId,
      bankId: formData.defaultBankId,
    });

    // Backend için MAC Address gerekiyor - "MANUAL" gönder (No-Mac yaklaşımı)
    const requestData = {
      ...formData,
      macAddress: 'MANUAL'  // Backend pt_mac_addr alanı için dummy değer
    };

    // Debug log
    console.log('📤 Terminal kayıt isteği:', requestData);

    setIsLoading(true);
    
    try {
      const result = terminal
        ? await updateTerminal(terminal.terminalId, requestData, user?.companyId, user?.id)
        : await createTerminal(requestData, user?.companyId, user?.id);

      if (result.ok) {
        showNotification('success', terminal ? 'Terminal güncellendi' : 'Terminal oluşturuldu');
        setTimeout(() => onClose(), 1000);
      } else {
        console.error('❌ Backend hatası:', result);
        const errorMessage = result.message || 'İşlem başarısız';
        showNotification('error', errorMessage);
        
        // Detaylı hata mesajı göster
        if (errorMessage.includes('bulunamadı')) {
          alert(`🚨 Backend Hatası:\n\n${errorMessage}\n\nLütfen dropdown'lardan başka bir değer seçin.`);
        }
      }
    } catch (error) {
      console.error('💥 Terminal kayıt exception:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000]"
        onClick={onClose}
      />

      {/* Sidebar Modal */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] overflow-y-auto">
        {/* Header - Sticky */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Monitor className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {terminal ? 'Terminal Düzenle' : 'Yeni Terminal'}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Satış noktası tanımlama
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

        {/* Notification */}
        {notification && (
          <div className={`mx-6 mt-4 p-3 rounded-lg border ${
            notification.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              {notification.message}
            </div>
          </div>
        )}

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Bilgilendirme */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <p className="font-medium mb-1">Terminal Nedir?</p>
                <p>Her terminal bir satış noktasını (kasa) temsil eder. Kasiyerler satış yaparken hangi terminalden işlem yaptıklarını seçerler.</p>
              </div>
            </div>
          </div>

          {/* Terminal Adı */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Terminal Adı <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.terminalName}
              onChange={(e) => handleChange('terminalName', e.target.value)}
              placeholder="Örn: Giriş Kat Ana Kasa"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Şube Seçimi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Şube <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.branchId}
              onChange={(e) => handleChange('branchId', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              required
            >
              <option value="">Şube Seçiniz</option>
              {branches.map(b => (
                <option key={b.branchId} value={b.branchId}>
                  {b.branchCode} - {b.branchName}
                </option>
              ))}
            </select>
          </div>

          {/* İş Merkezi Seçimi (Opsiyonel) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              İş Merkezi <span className="text-gray-400 text-xs">(Opsiyonel)</span>
            </label>
            <select
              value={formData.businessCenterId || ''}
              onChange={(e) => handleChange('businessCenterId', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">İş Merkezi Seçiniz (Opsiyonel)</option>
              {businessCenters.map(bc => (
                <option key={bc.businessCenterId} value={bc.businessCenterId}>
                  {bc.businessCenterCode} - {bc.businessCenterName}
                </option>
              ))}
            </select>
            {businessCenters.length === 0 && (
              <p className="text-xs text-gray-500 mt-1">
                💡 İş merkezi tanımlı değil. İsterseniz "Kartlar → İş Merkezi" menüsünden oluşturabilirsiniz.
              </p>
            )}
            {formData.businessCenterId && businessCenters.length > 0 && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Seçili: {businessCenters.find(bc => bc.businessCenterId === formData.businessCenterId)?.businessCenterName || 'Yükleniyor...'}
              </p>
            )}
          </div>

          {/* Varsayılan Depo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Varsayılan Depo (Stok Çıkışı) <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.defaultWarehouseId || ''}
              onChange={(e) => {
                const newValue = e.target.value;
                console.log('📦 DEPO SEÇİLDİ:', newValue);
                console.log('📦 Warehouse array:', warehouses);
                handleChange('defaultWarehouseId', newValue);
              }}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white ${
                !formData.defaultWarehouseId && terminal ? 'border-amber-400 bg-amber-50' : 'border-gray-300'
              }`}
              required
            >
              <option value="">
                {terminal && !formData.defaultWarehouseId ? '⚠️ Lütfen depo seçin' : 'Depo Seçiniz'}
              </option>
              {warehouses.map((w, index) => (
                <option key={`warehouse-${w.warehouseCode}-${index}`} value={w.warehouseId}>
                  {w.warehouseCode} - {w.warehouseName}
                </option>
              ))}
            </select>
            {warehouses.length === 0 && formData.companyId && (
              <p className="text-xs text-red-600 mt-1 font-medium">
                ❌ Depo bulunamadı. Lütfen önce depo tanımlayın.
              </p>
            )}
            {terminal && !formData.defaultWarehouseId && warehouses.length > 0 && (
              <p className="text-xs text-amber-600 mt-1 font-medium">
                ⚠️ Eski depo geçersiz: "{terminal.defaultWarehouseName || 'Bilinmiyor'}" - Lütfen yeni bir depo seçin
              </p>
            )}
            {formData.defaultWarehouseId && warehouses.length > 0 && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Seçili: {warehouses.find(w => w.warehouseId === formData.defaultWarehouseId)?.warehouseName || 'Yükleniyor...'}
              </p>
            )}
          </div>

          {/* Varsayılan Kasa */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Varsayılan Kasa (Nakit Tahsilat) <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.defaultCashId || ''}
              onChange={(e) => handleChange('defaultCashId', e.target.value)}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white ${
                !formData.defaultCashId && terminal ? 'border-amber-400 bg-amber-50' : 'border-gray-300'
              }`}
              required
            >
              <option value="">
                {terminal && !formData.defaultCashId ? '⚠️ Lütfen kasa seçin (eski kasa geçersiz)' : 'Kasa Seçiniz'}
              </option>
              {cashes.map(c => (
                <option key={c.cashId} value={c.cashId}>
                  {c.cashCode} - {c.cashName}
                </option>
              ))}
            </select>
            {cashes.length === 0 && formData.companyId && (
              <p className="text-xs text-red-600 mt-1 font-medium">
                ❌ Kasa bulunamadı. Lütfen önce kasa tanımlayın.
              </p>
            )}
            {terminal && !formData.defaultCashId && cashes.length > 0 && (
              <p className="text-xs text-amber-600 mt-1 font-medium">
                ⚠️ Eski kasa geçersiz: "{terminal.defaultCashName || 'Bilinmiyor'}" - Lütfen yeni bir kasa seçin
              </p>
            )}
            {formData.defaultCashId && cashes.length > 0 && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Seçili: {cashes.find(c => c.cashId === formData.defaultCashId)?.cashName || 'Yükleniyor...'}
              </p>
            )}
          </div>

          {/* Varsayılan Banka/POS */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Varsayılan POS/Banka (Kart Tahsilatı) <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.defaultBankId || ''}
              onChange={(e) => handleChange('defaultBankId', e.target.value)}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white ${
                !formData.defaultBankId && terminal ? 'border-amber-400 bg-amber-50' : 'border-gray-300'
              }`}
              required
            >
              <option value="">
                {terminal && !formData.defaultBankId ? '⚠️ Lütfen banka/POS seçin (eski hesap geçersiz)' : 'Banka/POS Seçiniz'}
              </option>
              {bankAccounts.map(b => (
                <option key={b.bankAccountId} value={b.bankAccountId}>
                  {b.bankaccountCode} - {b.bankaccountName}
                </option>
              ))}
            </select>
            {bankAccounts.length === 0 && formData.companyId && (
              <p className="text-xs text-red-600 mt-1 font-medium">
                ❌ Banka hesabı bulunamadı. Lütfen önce banka hesabı/POS tanımlayın.
              </p>
            )}
            {terminal && !formData.defaultBankId && bankAccounts.length > 0 && (
              <p className="text-xs text-amber-600 mt-1 font-medium">
                ⚠️ Eski banka/POS geçersiz: "{terminal.defaultBankName || 'Bilinmiyor'}" - Lütfen yeni bir hesap seçin
              </p>
            )}
            {formData.defaultBankId && bankAccounts.length > 0 && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Seçili: {bankAccounts.find(b => b.bankAccountId === formData.defaultBankId)?.bankaccountName || 'Yükleniyor...'}
              </p>
            )}
          </div>

          {/* Durum */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.isActive ?? true}
              onChange={(e) => handleChange('isActive', e.target.checked)}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label className="text-sm text-gray-700">Aktif</label>
          </div>

          {/* Footer - Sticky */}
          <div className="sticky bottom-0 bg-white border-t -mx-6 -mb-6 px-6 py-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {terminal ? 'Güncelle' : 'Oluştur'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default PosTerminalModal;
