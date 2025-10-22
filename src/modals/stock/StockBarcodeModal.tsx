import React, { useState, useEffect } from 'react';
import { 
  X, Save, AlertCircle, Building2, Package, BarChart3, Users, Code 
} from 'lucide-react';

// TypeScript interfaces
interface StockBarcodeResponse {
  id: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string;
  barcodeCode: string;
  stockCode: string;
  barcodeType: string;
  barcodeUnit: string;
  isMasterBarcode: boolean;
  branchCode: string;
  companyCode: string;
}

interface StockBarcodeFormData {
  barcodeCode: string;
  stockCode: string;
  barcodeType: string;
  barcodeUnit: string;
  isMasterBarcode: boolean;
}

interface FormErrors {
  [key: string]: string;
}

interface StockBarcodeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: StockBarcodeFormData) => void;
  initialData?: StockBarcodeResponse | null;
  loading?: boolean;
  errors?: FormErrors;
}

const defaultForm: StockBarcodeFormData = {
  barcodeCode: '',
  stockCode: '',
  barcodeType: 'EAN13',
  barcodeUnit: 'ADET',
  isMasterBarcode: false,
};

const StockBarcodeModal: React.FC<StockBarcodeModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
  errors = {}
}) => {
  const [formData, setFormData] = useState<StockBarcodeFormData>(defaultForm);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({
          barcodeCode: initialData.barcodeCode,
          stockCode: initialData.stockCode,
          barcodeType: initialData.barcodeType,
          barcodeUnit: initialData.barcodeUnit,
          isMasterBarcode: initialData.isMasterBarcode,
        });
      } else {
        setFormData(defaultForm);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const InputField = ({
    label,
    name,
    required = false,
    placeholder,
    maxLength,
    icon,
    children
  }: {
    label: string;
    name: keyof StockBarcodeFormData;
    required?: boolean;
    placeholder?: string;
    maxLength?: number;
    icon?: React.ReactNode;
    children?: React.ReactNode;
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
        {children || (
          <input
            type="text"
            value={formData[name] as string}
            onChange={(e) => setFormData(prev => ({ ...prev, [name]: e.target.value }))}
            placeholder={placeholder}
            maxLength={maxLength}
            disabled={loading}
            className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
              errors[name] ? 'border-red-300' : 'border-gray-200'
            } ${icon ? 'pl-10' : ''}`}
          />
        )}
      </div>
      {errors[name] && (
        <div className="flex items-center text-xs text-red-600">
          <AlertCircle className="w-3 h-3 mr-1" />
          {errors[name]}
        </div>
      )}
    </div>
  );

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
                <Package className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {initialData ? 'Barkod Düzenle' : 'Yeni Barkod Ekle'}
                </h3>
                <p className="text-sm text-gray-500">
                  {initialData ? 'Barkod bilgilerini güncelleyin' : 'Yeni barkod oluşturun'}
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
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Barcode Information */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <BarChart3 className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Barkod Bilgileri</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Barkod Kodu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.barcodeCode}
                    onChange={e => setFormData(prev => ({ ...prev, barcodeCode: e.target.value }))}
                    placeholder="8690123456789"
                    maxLength={50}
                    disabled={loading}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                      errors.barcodeCode ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                  {errors.barcodeCode && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.barcodeCode}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Stok Kodu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.stockCode}
                    onChange={e => setFormData(prev => ({ ...prev, stockCode: e.target.value }))}
                    placeholder="stk-001"
                    maxLength={50}
                    disabled={loading}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                      errors.stockCode ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                  {errors.stockCode && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.stockCode}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Barkod Tipi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.barcodeType}
                    onChange={e => setFormData(prev => ({ ...prev, barcodeType: e.target.value }))}
                    disabled={loading}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                      errors.barcodeType ? 'border-red-300' : 'border-gray-200'
                    }`}
                  >
                    <option value="EAN13">EAN13</option>
                    <option value="CODE128">CODE128</option>
                    <option value="QR">QR Code</option>
                  </select>
                  {errors.barcodeType && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.barcodeType}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Birim <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.barcodeUnit}
                    onChange={e => setFormData(prev => ({ ...prev, barcodeUnit: e.target.value }))}
                    disabled={loading}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                      errors.barcodeUnit ? 'border-red-300' : 'border-gray-200'
                    }`}
                  >
                    <option value="ADET">Adet</option>
                    <option value="KG">Kg</option>
                    <option value="LITRE">Litre</option>
                    <option value="METRE">Metre</option>
                  </select>
                  {errors.barcodeUnit && (
                    <div className="flex items-center text-xs text-red-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors.barcodeUnit}
                    </div>
                  )}
                </div>
              </div>
            </div>
            {/* Master Barcode Setting */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-gray-200 rounded-lg">
                  <Package className="w-4 h-4 text-gray-600" />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">Barkod Türü</h4>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isMasterBarcode"
                  checked={formData.isMasterBarcode}
                  onChange={e => setFormData(prev => ({ ...prev, isMasterBarcode: e.target.checked }))}
                  disabled={loading}
                  className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                />
                <label htmlFor="isMasterBarcode" className="ml-2 block text-xs text-gray-900">
                  Ana Barkod olarak işaretle
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Ana barkod, bu stok için birincil barkod kodu olacaktır.
              </p>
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
              onClick={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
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

export default StockBarcodeModal;
export type { StockBarcodeFormData, StockBarcodeResponse, FormErrors };
