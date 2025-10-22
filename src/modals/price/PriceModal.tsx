import React from 'react';
import { Save, X, AlertCircle } from 'lucide-react';

export interface PriceFormData {
  id?: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  priceDefinitionId: string;
  type: string;
  sourceCode: string;
  sequenceNumber: number;
  priceUnit: string;
  netPrice: number;
  grossPrice: number;
  branchCode: string;
  companyCode: string;
  customerId?: string;
}

interface PriceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  formData: PriceFormData;
  setFormData: (data: PriceFormData) => void;
  editingPrice: PriceFormData | null;
  isLoading: boolean;
  formErrors: Record<string, string>;
  priceDefinitions: Array<{ id: string; name: string; currency: string }>;
  customers: Array<{ id: string; name: string; type: string }>;
}

const PriceModal: React.FC<PriceModalProps> = ({
  open,
  onClose,
  onSubmit,
  formData,
  setFormData,
  editingPrice,
  isLoading,
  formErrors,
  priceDefinitions,
  customers
}) => {
  if (!open) return null;

  const InputField = ({
    label,
    name,
    type = 'text',
    required = false,
    placeholder,
    children,
    helpText
  }: {
    label: string;
    name: keyof PriceFormData;
    type?: string;
    required?: boolean;
    placeholder?: string;
    children?: React.ReactNode;
    helpText?: string;
  }) => (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children || (
        <input
          type={type}
          value={formData[name] as string | number}
          onChange={(e) => setFormData({ ...formData, [name]: type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value })}
          placeholder={placeholder}
          className={`w-full border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-slate-500 text-xs ${
            formErrors[name as string] ? 'border-red-500' : 'border-gray-300'
          }`}
        />
      )}
      {formErrors[name as string] && (
        <div className="flex items-center mt-1 text-xs text-red-600">
          <AlertCircle className="w-3 h-3 mr-1" />
          {formErrors[name as string]}
        </div>
      )}
      {helpText && !formErrors[name as string] && (
        <p className="text-xs text-gray-500 mt-1">{helpText}</p>
      )}
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000] ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-label="Kapat"
      />
      {/* Slide Modal */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[100001] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            {editingPrice ? 'Fiyat Listesi Düzenle' : 'Yeni Fiyat Listesi Ekle'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 px-6 py-4 max-h-[calc(100vh-120px)] overflow-y-auto">
          {/* Sistem Bilgileri */}
          <div className="bg-slate-50 p-3 rounded">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">Sistem Bilgileri</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <InputField label="Menu ID" name="menuId" required placeholder="MN-PL-001" />
              <InputField label="Ana Menu ID" name="mainMenuId" required placeholder="MAIN-PL-001" />
              <InputField label="Oluşturan Kullanıcı ID" name="createdUserId" required placeholder="USER-001" />
            </div>
          </div>
          {/* Fiyat Tanımı ve Tipi */}
          <div className="bg-slate-50 p-3 rounded">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">Fiyat Tanımı ve Tip</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InputField label="Fiyat Tanımı" name="priceDefinitionId" required>
                <select
                  value={formData.priceDefinitionId}
                  onChange={e => setFormData({ ...formData, priceDefinitionId: e.target.value })}
                  className={`w-full border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 ${formErrors.priceDefinitionId ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="">Fiyat tanımı seçiniz...</option>
                  {priceDefinitions.map(pd => (
                    <option key={pd.id} value={pd.id}>{pd.name} ({pd.currency})</option>
                  ))}
                </select>
              </InputField>
              <InputField label="Fiyat Tipi" name="type" required>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value })}
                  className="w-full border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
                >
                  <option value="SATIS">Satış</option>
                  <option value="ALIS">Alış</option>
                </select>
              </InputField>
            </div>
            <div className="mt-3">
              <InputField label="Müşteri (opsiyonel)" name="customerId">
                <select
                  value={formData.customerId || ''}
                  onChange={e => setFormData({ ...formData, customerId: e.target.value })}
                  className="w-full border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
                >
                  <option value="">Genel (herkese)</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                  ))}
                </select>
              </InputField>
            </div>
          </div>
          {/* Kaynak ve Sıralama */}
          <div className="bg-slate-50 p-3 rounded">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">Kaynak ve Sıralama</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <InputField label="Kaynak Kodu" name="sourceCode" required placeholder="STK-LAP-001" />
              <InputField label="Sıra Numarası" name="sequenceNumber" type="number" required placeholder="1" />
              <InputField label="Fiyat Birimi" name="priceUnit" required>
                <select
                  value={formData.priceUnit}
                  onChange={e => setFormData({ ...formData, priceUnit: e.target.value })}
                  className="w-full border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
                >
                  <option value="ADET">ADET</option>
                  <option value="KG">KG</option>
                  <option value="LITRE">LITRE</option>
                  <option value="METRE">METRE</option>
                  <option value="M2">M²</option>
                  <option value="SAAT">SAAT</option>
                  <option value="GUN">GÜN</option>
                </select>
              </InputField>
            </div>
          </div>
          {/* Fiyat Bilgileri */}
          <div className="bg-slate-50 p-3 rounded">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">Fiyat Bilgileri</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InputField label="Net Fiyat" name="netPrice" type="number" required placeholder="0.00" helpText="KDV hariç fiyat" />
              <InputField label="Brüt Fiyat" name="grossPrice" type="number" required placeholder="0.00" helpText="KDV dahil fiyat" />
            </div>
          </div>
          {/* Organizasyon Bilgileri */}
          <div className="bg-slate-50 p-3 rounded">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">Organizasyon Bilgileri</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InputField label="Şube Kodu" name="branchCode" required placeholder="BR001" />
              <InputField label="Şirket Kodu" name="companyCode" required placeholder="COMP001" />
            </div>
          </div>
          {/* Form Actions */}
          <div className="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-3 py-1.5 border rounded text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
            >
              {isLoading && (
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></div>
              )}
              <Save className="w-3 h-3 mr-1" />
              {editingPrice ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default PriceModal;
