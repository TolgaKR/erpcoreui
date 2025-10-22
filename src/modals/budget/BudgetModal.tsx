import React, { useState, useEffect } from 'react';
import { 
  X, Save, DollarSign, Building2, Users, Calendar,
  AlertCircle, Target, BarChart3
} from 'lucide-react';

// TypeScript Interfaces
interface BudgetFormData {
  budgetCode: string;
  budgetName: string;
  budgetType: 'REVENUE' | 'EXPENSE' | 'INVESTMENT' | 'OPERATIONAL';
  budgetCategory: string;
  budgetSubCategory: string;
  fiscalYear: number;
  budgetPeriod: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  totalBudgetAmount: number;
  currency: 'TRY' | 'USD' | 'EUR';
  departmentId: string;
  departmentName: string;
  responsiblePersonId: string;
  responsiblePersonName: string;
  approvalStatus: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION';
  isActive: boolean;
  startDate: string;
  endDate: string;
  description: string;
  notes: string;
  createdUserId: string;
  branchCode: string;
  companyCode: string;
}

interface BudgetDefinitionResponse {
  id: string;
  budgetCode: string;
  budgetName: string;
  budgetType: 'REVENUE' | 'EXPENSE' | 'INVESTMENT' | 'OPERATIONAL';
  budgetCategory: string;
  budgetSubCategory: string;
  fiscalYear: number;
  budgetPeriod: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  totalBudgetAmount: number;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  currency: 'TRY' | 'USD' | 'EUR';
  departmentId: string;
  departmentName: string;
  responsiblePersonId: string;
  responsiblePersonName: string;
  approvalStatus: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION';
  approvedBy?: string;
  approvedDate?: string;
  isActive: boolean;
  startDate: string;
  endDate: string;
  description: string;
  notes?: string;
  budgetItems: unknown[];
  createdUserId: string;
  createdAt: string;
  branchCode: string;
  companyCode: string;
  lastModifiedDate: string;
  version: number;
}

interface BudgetModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: BudgetFormData) => void;
  initialData: BudgetDefinitionResponse | null;
  loading: boolean;
  errors: { [key: string]: string };
}

const BudgetModal: React.FC<BudgetModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  errors
}) => {
  const [formData, setFormData] = useState<BudgetFormData>({
    budgetCode: '',
    budgetName: '',
    budgetType: 'OPERATIONAL',
    budgetCategory: '',
    budgetSubCategory: '',
    fiscalYear: new Date().getFullYear(),
    budgetPeriod: 'ANNUAL',
    totalBudgetAmount: 0,
    currency: 'TRY',
    departmentId: '',
    departmentName: '',
    responsiblePersonId: '',
    responsiblePersonName: '',
    approvalStatus: 'DRAFT',
    isActive: true,
    startDate: '',
    endDate: '',
    description: '',
    notes: '',
    createdUserId: '',
    branchCode: '',
    companyCode: ''
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Initialize form data when modal opens
  useEffect(() => {
    if (open && initialData) {
      setFormData({
        budgetCode: initialData.budgetCode,
        budgetName: initialData.budgetName,
        budgetType: initialData.budgetType,
        budgetCategory: initialData.budgetCategory,
        budgetSubCategory: initialData.budgetSubCategory,
        fiscalYear: initialData.fiscalYear,
        budgetPeriod: initialData.budgetPeriod,
        totalBudgetAmount: initialData.totalBudgetAmount,
        currency: initialData.currency,
        departmentId: initialData.departmentId,
        departmentName: initialData.departmentName,
        responsiblePersonId: initialData.responsiblePersonId,
        responsiblePersonName: initialData.responsiblePersonName,
        approvalStatus: initialData.approvalStatus,
        isActive: initialData.isActive,
        startDate: initialData.startDate,
        endDate: initialData.endDate,
        description: initialData.description,
        notes: initialData.notes || '',
        createdUserId: initialData.createdUserId,
        branchCode: initialData.branchCode,
        companyCode: initialData.companyCode
      });
    } else if (open && !initialData) {
      // Reset form for new budget
      setFormData({
        budgetCode: '',
        budgetName: '',
        budgetType: 'OPERATIONAL',
        budgetCategory: '',
        budgetSubCategory: '',
        fiscalYear: new Date().getFullYear(),
        budgetPeriod: 'ANNUAL',
        totalBudgetAmount: 0,
        currency: 'TRY',
        departmentId: '',
        departmentName: '',
        responsiblePersonId: '',
        responsiblePersonName: '',
        approvalStatus: 'DRAFT',
        isActive: true,
        startDate: '',
        endDate: '',
        description: '',
        notes: '',
        createdUserId: '',
        branchCode: '',
        companyCode: ''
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

    if (!formData.budgetCode.trim()) errors.budgetCode = 'Bütçe kodu gereklidir';
    if (!formData.budgetName.trim()) errors.budgetName = 'Bütçe adı gereklidir';
    if (!formData.budgetCategory.trim()) errors.budgetCategory = 'Bütçe kategorisi gereklidir';
    if (!formData.budgetSubCategory.trim()) errors.budgetSubCategory = 'Alt kategori gereklidir';
    if (!formData.departmentId.trim()) errors.departmentId = 'Departman ID gereklidir';
    if (!formData.departmentName.trim()) errors.departmentName = 'Departman adı gereklidir';
    if (!formData.responsiblePersonId.trim()) errors.responsiblePersonId = 'Sorumlu kişi ID gereklidir';
    if (!formData.responsiblePersonName.trim()) errors.responsiblePersonName = 'Sorumlu kişi adı gereklidir';
    if (!formData.startDate.trim()) errors.startDate = 'Başlangıç tarihi gereklidir';
    if (!formData.endDate.trim()) errors.endDate = 'Bitiş tarihi gereklidir';
    if (!formData.description.trim()) errors.description = 'Açıklama gereklidir';
    if (!formData.createdUserId.trim()) errors.createdUserId = 'Oluşturan kullanıcı ID gereklidir';
    if (!formData.branchCode.trim()) errors.branchCode = 'Şube kodu gereklidir';
    if (!formData.companyCode.trim()) errors.companyCode = 'Şirket kodu gereklidir';

    // Validate budget amount
    if (formData.totalBudgetAmount <= 0) {
      errors.totalBudgetAmount = 'Bütçe tutarı 0\'dan büyük olmalıdır';
    }

    // Validate fiscal year
    if (formData.fiscalYear < 2020 || formData.fiscalYear > 2030) {
      errors.fiscalYear = 'Mali yıl 2020-2030 arasında olmalıdır';
    }

    // Validate date range
    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      if (startDate >= endDate) {
        errors.endDate = 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır';
      }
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



  const formatCurrency = (amount: number, currency: string = 'TRY'): string => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency
    }).format(amount);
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
                  <DollarSign className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {initialData ? 'Bütçe Tanımı Düzenle' : 'Yeni Bütçe Tanımı Ekle'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {initialData ? 'Bütçe tanımı bilgilerini güncelleyin' : 'Yeni bütçe tanımı oluşturun'}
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
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <DollarSign className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Temel Bilgiler</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bütçe Kodu *
                  </label>
                  <input
                    type="text"
                    value={formData.budgetCode}
                    onChange={(e) => setFormData({ ...formData, budgetCode: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.budgetCode ? 'border-red-300' : ''
                    }`}
                    placeholder="BDG2024001"
                  />
                  {formErrors.budgetCode && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.budgetCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bütçe Adı *
                  </label>
                  <input
                    type="text"
                    value={formData.budgetName}
                    onChange={(e) => setFormData({ ...formData, budgetName: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.budgetName ? 'border-red-300' : ''
                    }`}
                    placeholder="Pazarlama ve Reklam Bütçesi"
                  />
                  {formErrors.budgetName && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.budgetName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bütçe Tipi
                  </label>
                  <select
                    value={formData.budgetType}
                                         onChange={(e) => setFormData({ ...formData, budgetType: e.target.value as 'REVENUE' | 'EXPENSE' | 'INVESTMENT' | 'OPERATIONAL' })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                  >
                    <option value="REVENUE">Gelir</option>
                    <option value="EXPENSE">Gider</option>
                    <option value="INVESTMENT">Yatırım</option>
                    <option value="OPERATIONAL">Operasyonel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Mali Yıl *
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2030"
                    value={formData.fiscalYear}
                    onChange={(e) => setFormData({ ...formData, fiscalYear: parseInt(e.target.value) || new Date().getFullYear() })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.fiscalYear ? 'border-red-300' : ''
                    }`}
                    placeholder="2024"
                  />
                  {formErrors.fiscalYear && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.fiscalYear}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Category and Period */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <BarChart3 className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Kategori ve Periyot</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bütçe Kategorisi *
                  </label>
                  <input
                    type="text"
                    value={formData.budgetCategory}
                    onChange={(e) => setFormData({ ...formData, budgetCategory: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.budgetCategory ? 'border-red-300' : ''
                    }`}
                    placeholder="Pazarlama"
                  />
                  {formErrors.budgetCategory && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.budgetCategory}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Alt Kategori *
                  </label>
                  <input
                    type="text"
                    value={formData.budgetSubCategory}
                    onChange={(e) => setFormData({ ...formData, budgetSubCategory: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.budgetSubCategory ? 'border-red-300' : ''
                    }`}
                    placeholder="Dijital Pazarlama"
                  />
                  {formErrors.budgetSubCategory && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.budgetSubCategory}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bütçe Periyodu
                  </label>
                  <select
                    value={formData.budgetPeriod}
                                         onChange={(e) => setFormData({ ...formData, budgetPeriod: e.target.value as 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                  >
                    <option value="MONTHLY">Aylık</option>
                    <option value="QUARTERLY">Üç Aylık</option>
                    <option value="ANNUAL">Yıllık</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Para Birimi
                  </label>
                  <select
                    value={formData.currency}
                                         onChange={(e) => setFormData({ ...formData, currency: e.target.value as 'TRY' | 'USD' | 'EUR' })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                  >
                    <option value="TRY">Türk Lirası (₺)</option>
                    <option value="USD">Amerikan Doları ($)</option>
                    <option value="EUR">Euro (€)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Financial Information */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Target className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Finansal Bilgiler</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Toplam Bütçe Tutarı *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.totalBudgetAmount}
                    onChange={(e) => setFormData({ ...formData, totalBudgetAmount: parseFloat(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.totalBudgetAmount ? 'border-red-300' : ''
                    }`}
                    placeholder="500000"
                  />
                  {formErrors.totalBudgetAmount && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.totalBudgetAmount}</p>
                  )}
                  {formData.totalBudgetAmount > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      {formatCurrency(formData.totalBudgetAmount, formData.currency)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Onay Durumu
                  </label>
                  <select
                    value={formData.approvalStatus}
                                         onChange={(e) => setFormData({ ...formData, approvalStatus: e.target.value as 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION' })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                  >
                    <option value="DRAFT">Taslak</option>
                    <option value="PENDING">Onay Bekliyor</option>
                    <option value="APPROVED">Onaylandı</option>
                    <option value="REJECTED">Reddedildi</option>
                    <option value="REVISION">Revizyon</option>
                  </select>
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
              </div>
            </div>

            {/* Department and Responsible Person */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Building2 className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Departman ve Sorumlu</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Departman ID *
                  </label>
                  <input
                    type="text"
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.departmentId ? 'border-red-300' : ''
                    }`}
                    placeholder="dept-001"
                  />
                  {formErrors.departmentId && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.departmentId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Departman Adı *
                  </label>
                  <input
                    type="text"
                    value={formData.departmentName}
                    onChange={(e) => setFormData({ ...formData, departmentName: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.departmentName ? 'border-red-300' : ''
                    }`}
                    placeholder="Pazarlama Departmanı"
                  />
                  {formErrors.departmentName && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.departmentName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Sorumlu Kişi ID *
                  </label>
                  <input
                    type="text"
                    value={formData.responsiblePersonId}
                    onChange={(e) => setFormData({ ...formData, responsiblePersonId: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.responsiblePersonId ? 'border-red-300' : ''
                    }`}
                    placeholder="emp-001"
                  />
                  {formErrors.responsiblePersonId && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.responsiblePersonId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Sorumlu Kişi Adı *
                  </label>
                  <input
                    type="text"
                    value={formData.responsiblePersonName}
                    onChange={(e) => setFormData({ ...formData, responsiblePersonName: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.responsiblePersonName ? 'border-red-300' : ''
                    }`}
                    placeholder="Ahmet Yılmaz"
                  />
                  {formErrors.responsiblePersonName && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.responsiblePersonName}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Calendar className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Tarih Aralığı</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Başlangıç Tarihi *
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.startDate ? 'border-red-300' : ''
                    }`}
                  />
                  {formErrors.startDate && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.startDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bitiş Tarihi *
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.endDate ? 'border-red-300' : ''
                    }`}
                  />
                  {formErrors.endDate && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.endDate}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Description and Notes */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <AlertCircle className="w-4 h-4 text-gray-600" />
                <h4 className="text-sm font-medium text-gray-900">Açıklama ve Notlar</h4>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Açıklama *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors ${
                      formErrors.description ? 'border-red-300' : ''
                    }`}
                    placeholder="Bütçe tanımı hakkında detaylı açıklama..."
                  />
                  {formErrors.description && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.description}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Notlar
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 transition-colors"
                    placeholder="Ek notlar veya açıklamalar..."
                  />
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

export default BudgetModal;
