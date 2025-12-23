import React from 'react';
import { X, Save, AlertCircle, User, Hash, DollarSign, Briefcase, Mail } from 'lucide-react';
import { EmployeeResponseDto, EmployeeRequestDto } from '../../types/employee';
import { EmployeeTypeResponseDto } from '../../types/employeeType';

interface FormErrors {
  [key: string]: string;
}

interface EmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: EmployeeRequestDto) => void;
  initialData: EmployeeResponseDto | null;
  loading: boolean;
  errors: FormErrors;
  employeeTypes: EmployeeTypeResponseDto[];
  companyId: string;
  branchId: string;
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors,
  employeeTypes,
  companyId,
  branchId,
}) => {
  console.log('EmployeeModal - employeeTypes:', employeeTypes); // Debug log
  const [formData, setFormData] = React.useState<EmployeeRequestDto>({
    employeeCode: '',
    employeeName: '',
    employeeSurname: '',
    taxofficeNumber: undefined,
    employeeSalary: undefined,
    email: '', // Yeni eklendi
    isActive: true,
    companyId: companyId,
    branchId: branchId,
    subMenuId: undefined,
    employeeTypeId: undefined,
  });

  React.useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({
          employeeCode: initialData.employeeCode,
          employeeName: initialData.employeeName,
          employeeSurname: initialData.employeeSurname,
          taxofficeNumber: initialData.taxofficeNumber || undefined,
          employeeSalary: initialData.employeeSalary || undefined,
          email: initialData.email || '', // Yeni eklendi
          isActive: initialData.isActive,
          companyId: initialData.companyId,
          branchId: initialData.branchId,
          subMenuId: initialData.subMenuId || undefined,
          employeeTypeId: initialData.employeeTypeId || undefined,
        });
      } else {
        setFormData({
          employeeCode: '',
          employeeName: '',
          employeeSurname: '',
          taxofficeNumber: undefined,
          employeeSalary: undefined,
          email: '', // Yeni eklendi
          isActive: true,
          companyId: companyId,
          branchId: branchId,
          subMenuId: undefined,
          employeeTypeId: undefined,
        });
      }
    }
  }, [initialData, open, companyId, branchId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : (type === 'number' ? (value === '' ? undefined : Number(value)) : value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleClose = () => {
    onClose();
  };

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
        className={`fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl rounded-l-lg transform transition-transform duration-300 ease-in-out z-[100001] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Çalışan Kartı Düzenle' : 'Yeni Çalışan Kartı Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Çalışan bilgilerini güncelleyin' : 'Yeni çalışan oluşturun'}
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

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Employee Information */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-1.5 bg-gray-200 rounded-lg">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">Çalışan Bilgileri</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Çalışan Kodu */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Çalışan Kodu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="employeeCode"
                        value={formData.employeeCode}
                        onChange={handleChange}
                        placeholder="EMP001"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.employeeCode ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.employeeCode && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.employeeCode}
                      </div>
                    )}
                  </div>

                  {/* Adı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Adı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="employeeName"
                        value={formData.employeeName}
                        onChange={handleChange}
                        placeholder="Ahmet"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.employeeName ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.employeeName && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.employeeName}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Soyadı */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Soyadı <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="employeeSurname"
                        value={formData.employeeSurname}
                        onChange={handleChange}
                        placeholder="Yılmaz"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.employeeSurname ? 'border-red-300' : 'border-gray-200'
                        }`}
                        required
                      />
                    </div>
                    {errors.employeeSurname && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.employeeSurname}
                      </div>
                    )}
                  </div>

                  {/* Vergi Dairesi Numarası */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Vergi Dairesi Numarası (Opsiyonel)
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="taxofficeNumber"
                        value={formData.taxofficeNumber || ''}
                        onChange={handleChange}
                        placeholder="1234567890"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.taxofficeNumber ? 'border-red-300' : 'border-gray-200'
                        }`}
                      />
                    </div>
                    {errors.taxofficeNumber && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.taxofficeNumber}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Maaş */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Maaş (Opsiyonel)
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        name="employeeSalary"
                        value={formData.employeeSalary || ''}
                        onChange={handleChange}
                        placeholder="50000"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.employeeSalary ? 'border-red-300' : 'border-gray-200'
                        }`}
                      />
                    </div>
                    {errors.employeeSalary && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.employeeSalary}
                      </div>
                    )}
                  </div>
                  
                  {/* Çalışan Tipi */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Çalışan Tipi (Opsiyonel)
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        name="employeeTypeId"
                        value={formData.employeeTypeId || ''}
                        onChange={handleChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.employeeTypeId ? 'border-red-300' : 'border-gray-200'
                        }`}
                      >
                        <option value="">Seçiniz...</option>
                        {employeeTypes.map(type => (
                          <option key={type.employeeTypeId} value={type.employeeTypeId}>{type.typeName}</option>
                        ))}
                      </select>
                    </div>
                    {errors.employeeTypeId && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.employeeTypeId}
                      </div>
                    )}
                  </div>
                </div>

                {/* E-posta ve Durum - aynı kart içinde */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* E-posta */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      E-posta (Opsiyonel)
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email || ''}
                        onChange={handleChange}
                        placeholder="örnek@şirket.com"
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors ${
                          errors.email ? 'border-red-300' : 'border-gray-200'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <div className="flex items-center text-xs text-red-600">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.email}
                      </div>
                    )}
                  </div>

                  {/* Durum */}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-700">
                      Durum <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="isActive"
                      value={formData.isActive ? 'true' : 'false'}
                      onChange={(e) =>
                        setFormData(prev => ({ ...prev, isActive: e.target.value === 'true' }))
                      }
                      className="w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Pasif</option>
                    </select>
                  </div>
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
                type="submit"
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
      </div>
    </>
  );
};

export default EmployeeModal;











































































































