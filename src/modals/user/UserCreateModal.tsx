import React from 'react';
import { X, Save, AlertCircle, User as UserIcon, Hash, Mail } from 'lucide-react';
import type { UserRequestDto } from '../../types/user';

interface FormErrors {
  [key: string]: string;
}

interface UserCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: UserRequestDto, isActive: boolean) => Promise<void> | void;
  loading: boolean;
  errors: FormErrors;
  companyId: string;
  branchId: string;
}

const UserCreateModal: React.FC<UserCreateModalProps> = ({
  open,
  onClose,
  onSubmit,
  loading,
  errors,
  companyId,
  branchId,
}) => {
  const [formData, setFormData] = React.useState<UserRequestDto>({
    userName: '',
    userSurname: '',
    userCode: '',
    userUsername: '',
    companyId,
    branchId,
  });

  const [isActive, setIsActive] = React.useState<boolean>(true);

  React.useEffect(() => {
    if (!open) return;
    setFormData({
      userName: '',
      userSurname: '',
      userCode: '',
      userUsername: '',
      companyId,
      branchId,
    });
    setIsActive(true);
  }, [open, companyId, branchId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData, isActive);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 transition-opacity duration-300 z-[100000]"
        onClick={onClose}
        aria-label="Kapat"
      />

      {/* Slide Modal */}
      <div className="fixed right-0 top-0 h-full w-full max-w-xl bg-white shadow-2xl rounded-l-lg z-[100001]">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Yeni Kullanıcı</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Kullanıcı oluşturulunca şifre mail ile gönderilir
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={loading}
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Global errors */}
            {errors?.global && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
                  <span className="text-xs text-red-700">{errors.global}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kullanıcı Kodu</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    name="userCode"
                    value={formData.userCode}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-slate-500 focus:outline-none ${
                      errors.userCode ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Örn: USR_0001"
                    required
                    disabled={loading}
                  />
                </div>
                {errors.userCode && <p className="text-xs text-red-600 mt-1">{errors.userCode}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Ad</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      name="userName"
                      value={formData.userName}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-slate-500 focus:outline-none ${
                        errors.userName ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ad"
                      required
                      disabled={loading}
                    />
                  </div>
                  {errors.userName && <p className="text-xs text-red-600 mt-1">{errors.userName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Soyad</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      name="userSurname"
                      value={formData.userSurname}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-slate-500 focus:outline-none ${
                        errors.userSurname ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Soyad"
                      required
                      disabled={loading}
                    />
                  </div>
                  {errors.userSurname && <p className="text-xs text-red-600 mt-1">{errors.userSurname}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Aktiflik</label>
                  <select
                    value={isActive ? 'true' : 'false'}
                    onChange={(e) => setIsActive(e.target.value === 'true')}
                    className="w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-slate-500 focus:outline-none border-gray-300"
                    disabled={loading}
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">E-posta / Username</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      name="userUsername"
                      value={formData.userUsername}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-slate-500 focus:outline-none ${
                        errors.userUsername ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="mail@firma.com"
                      required
                      disabled={loading}
                    />
                  </div>
                  {errors.userUsername && <p className="text-xs text-red-600 mt-1">{errors.userUsername}</p>}
                </div>
              </div>

            </form>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 bg-white">
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                disabled={loading}
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => onSubmit(formData, isActive)}
                className="inline-flex items-center px-3 py-2 text-xs font-medium text-white bg-slate-600 rounded-md hover:bg-slate-700 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Kullanıcı Oluştur
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserCreateModal;








