import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2, DollarSign, Calendar, 
  Building2, TrendingUp, Users, Download,
  AlertCircle, CheckCircle, BarChart3, Target, ArrowDown
} from 'lucide-react';
import BudgetModal from '../../modals/budget/BudgetModal';

// TypeScript Interfaces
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
  budgetItems: BudgetItem[];
  createdUserId: string;
  createdAt: string;
  branchCode: string;
  companyCode: string;
  lastModifiedDate: string;
  version: number;
}

interface BudgetItem {
  id: string;
  itemName: string;
  itemDescription: string;
  plannedAmount: number;
  actualAmount: number;
  variance: number;
  variancePercentage: number;
  month: number;
  quarter: number;
}

interface FormErrors {
  [key: string]: string;
}



const BudgetDefinitionPage: React.FC = () => {
  // State Management
  const [budgets, setBudgets] = useState<BudgetDefinitionResponse[]>([]);
  const [filteredBudgets, setFilteredBudgets] = useState<BudgetDefinitionResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetDefinitionResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [selectedBudgets, setSelectedBudgets] = useState<string[]>([]);

  const [formData, setFormData] = useState<{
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
  }>({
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

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Mock Data
  const mockBudgets: BudgetDefinitionResponse[] = React.useMemo(() => [
    {
      id: 'budget-uuid-1',
      budgetCode: 'BDG2024001',
      budgetName: 'Pazarlama ve Reklam Bütçesi',
      budgetType: 'EXPENSE',
      budgetCategory: 'Pazarlama',
      budgetSubCategory: 'Dijital Pazarlama',
      fiscalYear: 2024,
      budgetPeriod: 'ANNUAL',
      totalBudgetAmount: 500000,
      allocatedAmount: 450000,
      spentAmount: 285000,
      remainingAmount: 165000,
      currency: 'TRY',
      departmentId: 'dept-001',
      departmentName: 'Pazarlama Departmanı',
      responsiblePersonId: 'emp-001',
      responsiblePersonName: 'Ahmet Yılmaz',
      approvalStatus: 'APPROVED',
      approvedBy: 'Mehmet Kaya',
      approvedDate: '2024-01-15',
      isActive: true,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      description: 'Yıllık pazarlama ve reklam faaliyetleri için ayrılan bütçe',
      notes: 'Q3 sonunda revizyon gerekebilir',
      budgetItems: [
        {
          id: 'item-1',
          itemName: 'Google Ads',
          itemDescription: 'Google reklamları',
          plannedAmount: 120000,
          actualAmount: 95000,
          variance: -25000,
          variancePercentage: -20.8,
          month: 1,
          quarter: 1
        }
      ],
      createdUserId: 'user-001',
      createdAt: '2024-01-10T09:30:00',
      branchCode: '001',
      companyCode: '001',
      lastModifiedDate: '2024-01-28T14:22:00',
      version: 2
    },
    {
      id: 'budget-uuid-2',
      budgetCode: 'BDG2024002',
      budgetName: 'İK ve Eğitim Bütçesi',
      budgetType: 'OPERATIONAL',
      budgetCategory: 'İnsan Kaynakları',
      budgetSubCategory: 'Eğitim ve Geliştirme',
      fiscalYear: 2024,
      budgetPeriod: 'ANNUAL',
      totalBudgetAmount: 300000,
      allocatedAmount: 300000,
      spentAmount: 125000,
      remainingAmount: 175000,
      currency: 'TRY',
      departmentId: 'dept-002',
      departmentName: 'İnsan Kaynakları',
      responsiblePersonId: 'emp-002',
      responsiblePersonName: 'Fatma Kaya',
      approvalStatus: 'APPROVED',
      approvedBy: 'Ali Demir',
      approvedDate: '2024-01-12',
      isActive: true,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      description: 'Personel eğitimi ve gelişim programları bütçesi',
      notes: '',
      budgetItems: [],
      createdUserId: 'user-002',
      createdAt: '2024-01-08T11:45:00',
      branchCode: '001',
      companyCode: '001',
      lastModifiedDate: '2024-01-20T16:15:00',
      version: 1
    },
    {
      id: 'budget-uuid-3',
      budgetCode: 'BDG2024003',
      budgetName: 'Teknoloji Altyapı Yatırımı',
      budgetType: 'INVESTMENT',
      budgetCategory: 'Bilgi Teknolojileri',
      budgetSubCategory: 'Donanım ve Yazılım',
      fiscalYear: 2024,
      budgetPeriod: 'ANNUAL',
      totalBudgetAmount: 750000,
      allocatedAmount: 600000,
      spentAmount: 220000,
      remainingAmount: 380000,
      currency: 'TRY',
      departmentId: 'dept-003',
      departmentName: 'Bilgi İşlem',
      responsiblePersonId: 'emp-003',
      responsiblePersonName: 'Mehmet Demir',
      approvalStatus: 'PENDING',
      isActive: true,
      startDate: '2024-02-01',
      endDate: '2024-12-31',
      description: 'Sunucu ve yazılım altyapısı modernizasyonu',
      notes: 'Onay bekliyor, acil',
      budgetItems: [],
      createdUserId: 'user-003',
      createdAt: '2024-01-20T08:20:00',
      branchCode: '002',
      companyCode: '001',
      lastModifiedDate: '2024-01-25T10:30:00',
      version: 3
    },
    {
      id: 'budget-uuid-4',
      budgetCode: 'BDG2024004',
      budgetName: 'Satış Hedefleri ve Komisyonlar',
      budgetType: 'REVENUE',
      budgetCategory: 'Satış',
      budgetSubCategory: 'Hedef ve Komisyonlar',
      fiscalYear: 2024,
      budgetPeriod: 'QUARTERLY',
      totalBudgetAmount: 2500000,
      allocatedAmount: 2500000,
      spentAmount: 680000,
      remainingAmount: 1820000,
      currency: 'TRY',
      departmentId: 'dept-004',
      departmentName: 'Satış Departmanı',
      responsiblePersonId: 'emp-004',
      responsiblePersonName: 'Ayşe Özkan',
      approvalStatus: 'APPROVED',
      approvedBy: 'Cenk Yılmaz',
      approvedDate: '2024-01-05',
      isActive: true,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      description: 'Satış ekibi hedefleri ve komisyon ödemeleri',
      notes: 'Q1 hedefleri aşıldı',
      budgetItems: [],
      createdUserId: 'user-004',
      createdAt: '2024-01-02T15:10:00',
      branchCode: '001',
      companyCode: '001',
      lastModifiedDate: '2024-01-30T09:45:00',
      version: 1
    },
    {
      id: 'budget-uuid-5',
      budgetCode: 'BDG2024005',
      budgetName: 'Operasyonel Giderler',
      budgetType: 'EXPENSE',
      budgetCategory: 'Operasyon',
      budgetSubCategory: 'Genel Giderler',
      fiscalYear: 2024,
      budgetPeriod: 'MONTHLY',
      totalBudgetAmount: 180000,
      allocatedAmount: 180000,
      spentAmount: 35000,
      remainingAmount: 145000,
      currency: 'TRY',
      departmentId: 'dept-005',
      departmentName: 'Operasyon',
      responsiblePersonId: 'emp-005',
      responsiblePersonName: 'Can Arslan',
      approvalStatus: 'APPROVED',
      approvedBy: 'Sibel Kaya',
      approvedDate: '2024-01-18',
      isActive: true,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      description: 'Aylık operasyonel giderler ve maliyetler',
      notes: 'Aylık takip gerekli',
      budgetItems: [],
      createdUserId: 'user-005',
      createdAt: '2024-01-15T13:25:00',
      branchCode: '002',
      companyCode: '001',
      lastModifiedDate: '2024-01-28T11:20:00',
      version: 1
    },
    {
      id: 'budget-uuid-6',
      budgetCode: 'BDG2024006',
      budgetName: 'Ar-Ge Projesi Bütçesi',
      budgetType: 'INVESTMENT',
      budgetCategory: 'Araştırma Geliştirme',
      budgetSubCategory: 'Yeni Ürün Geliştirme',
      fiscalYear: 2024,
      budgetPeriod: 'ANNUAL',
      totalBudgetAmount: 400000,
      allocatedAmount: 350000,
      spentAmount: 85000,
      remainingAmount: 265000,
      currency: 'TRY',
      departmentId: 'dept-006',
      departmentName: 'Ar-Ge',
      responsiblePersonId: 'emp-006',
      responsiblePersonName: 'Elif Şahin',
      approvalStatus: 'REVISION',
      isActive: true,
      startDate: '2024-03-01',
      endDate: '2024-12-31',
      description: 'Yeni ürün geliştirme ve ar-ge faaliyetleri',
      notes: 'Revizyon süreci devam ediyor',
      budgetItems: [],
      createdUserId: 'user-006',
      createdAt: '2024-01-25T16:40:00',
      branchCode: '001',
      companyCode: '001',
      lastModifiedDate: '2024-01-29T08:15:00',
      version: 4
    }
  ], []);

  // Effects
  useEffect(() => {
    const loadBudgets = async (): Promise<void> => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setBudgets(mockBudgets);
        setFilteredBudgets(mockBudgets);
      } catch (error) {
        console.error('Error loading budgets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadBudgets();
  }, [mockBudgets]);

  // Filtering
  useEffect(() => {
    const filtered = budgets.filter(budget => {
      return (
        (budget.budgetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         budget.budgetCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         budget.budgetCategory.toLowerCase().includes(searchTerm.toLowerCase()) ||
         budget.responsiblePersonName.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedType === '' || budget.budgetType === selectedType) &&
        (selectedStatus === '' || budget.approvalStatus === selectedStatus) &&
        (selectedDepartment === '' || budget.departmentName === selectedDepartment) &&
        (selectedYear === '' || budget.fiscalYear.toString() === selectedYear) &&
        (selectedPeriod === '' || budget.budgetPeriod === selectedPeriod)
      );
    });
    setFilteredBudgets(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedType, selectedStatus, selectedDepartment, selectedYear, selectedPeriod, budgets]);

  // Pagination
  const totalPages = Math.ceil(filteredBudgets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredBudgets.slice(startIndex, endIndex);

  // Validation
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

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

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Utility functions
  const getBudgetTypeIcon = (budgetType: string): React.ReactNode => {
    switch (budgetType) {
      case 'REVENUE': return <TrendingUp className="w-4 h-4" />;
      case 'EXPENSE': return <ArrowDown className="w-4 h-4" />;
      case 'INVESTMENT': return <Target className="w-4 h-4" />;
      case 'OPERATIONAL': return <BarChart3 className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const getBudgetTypeColor = (budgetType: string): string => {
    switch (budgetType) {
      case 'REVENUE': return 'text-green-600';
      case 'EXPENSE': return 'text-red-600';
      case 'INVESTMENT': return 'text-blue-600';
      case 'OPERATIONAL': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getBudgetTypeLabel = (budgetType: string): string => {
    switch (budgetType) {
      case 'REVENUE': return 'Gelir';
      case 'EXPENSE': return 'Gider';
      case 'INVESTMENT': return 'Yatırım';
      case 'OPERATIONAL': return 'Operasyonel';
      default: return budgetType;
    }
  };

  const getApprovalStatusColor = (status: string): string => {
    switch (status) {
      case 'APPROVED': return 'text-green-600';
      case 'PENDING': return 'text-yellow-600';
      case 'REJECTED': return 'text-red-600';
      case 'REVISION': return 'text-orange-600';
      case 'DRAFT': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getApprovalStatusLabel = (status: string): string => {
    switch (status) {
      case 'APPROVED': return 'Onaylandı';
      case 'PENDING': return 'Onay Bekliyor';
      case 'REJECTED': return 'Reddedildi';
      case 'REVISION': return 'Revizyon';
      case 'DRAFT': return 'Taslak';
      default: return status;
    }
  };

  const getPeriodLabel = (period: string): string => {
    switch (period) {
      case 'MONTHLY': return 'Aylık';
      case 'QUARTERLY': return 'Üç Aylık';
      case 'ANNUAL': return 'Yıllık';
      default: return period;
    }
  };

  const formatCurrency = (amount: number, currency: string = 'TRY'): string => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getUtilizationPercentage = (spent: number, total: number): number => {
    return total > 0 ? (spent / total) * 100 : 0;
  };

  const getUtilizationColor = (percentage: number): string => {
    if (percentage > 90) return 'bg-red-500';
    if (percentage > 75) return 'bg-yellow-500';
    if (percentage > 50) return 'bg-blue-500';
    return 'bg-green-500';
  };

  // Event Handlers
  const handleSubmit = async (formData: {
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
  }) => {
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (editingBudget) {
        const updatedBudget: BudgetDefinitionResponse = {
          ...editingBudget,
          ...formData,
          totalBudgetAmount: Number(formData.totalBudgetAmount),
          fiscalYear: Number(formData.fiscalYear),
          allocatedAmount: editingBudget.allocatedAmount,
          spentAmount: editingBudget.spentAmount,
          remainingAmount: Number(formData.totalBudgetAmount) - editingBudget.spentAmount,
          lastModifiedDate: new Date().toISOString(),
          version: editingBudget.version + 1
        };
        setBudgets(prev => prev.map(b => b.id === editingBudget.id ? updatedBudget : b));
        showNotification('success', 'Bütçe tanımı başarıyla güncellendi');
      } else {
        const newBudget: BudgetDefinitionResponse = {
          id: Date.now().toString(),
          ...formData,
          totalBudgetAmount: Number(formData.totalBudgetAmount),
          fiscalYear: Number(formData.fiscalYear),
          allocatedAmount: Number(formData.totalBudgetAmount),
          spentAmount: 0,
          remainingAmount: Number(formData.totalBudgetAmount),
          budgetItems: [],
          createdAt: new Date().toISOString(),
          lastModifiedDate: new Date().toISOString(),
          version: 1
        };
        setBudgets(prev => [newBudget, ...prev]);
        showNotification('success', 'Yeni bütçe tanımı başarıyla eklendi');
      }
      
      resetForm();
    } catch {
      showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (budget: BudgetDefinitionResponse) => {
    setEditingBudget(budget);
    setFormData({
      budgetCode: budget.budgetCode,
      budgetName: budget.budgetName,
      budgetType: budget.budgetType as 'REVENUE' | 'EXPENSE' | 'INVESTMENT' | 'OPERATIONAL',
      budgetCategory: budget.budgetCategory,
      budgetSubCategory: budget.budgetSubCategory,
      fiscalYear: budget.fiscalYear,
      budgetPeriod: budget.budgetPeriod as 'MONTHLY' | 'QUARTERLY' | 'ANNUAL',
      totalBudgetAmount: budget.totalBudgetAmount,
      currency: budget.currency as 'TRY' | 'USD' | 'EUR',
      departmentId: budget.departmentId,
      departmentName: budget.departmentName,
      responsiblePersonId: budget.responsiblePersonId,
      responsiblePersonName: budget.responsiblePersonName,
      approvalStatus: budget.approvalStatus as 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION',
      isActive: budget.isActive,
      startDate: budget.startDate,
      endDate: budget.endDate,
      description: budget.description,
      notes: budget.notes || '',
      createdUserId: budget.createdUserId,
      branchCode: budget.branchCode,
      companyCode: budget.companyCode
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu bütçe tanımını silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setBudgets(prev => prev.filter(b => b.id !== id));
        showNotification('success', 'Bütçe tanımı başarıyla silindi');
      } catch {
        showNotification('error', 'Silme işlemi sırasında bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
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
    setFormErrors({});
    setEditingBudget(null);
    setIsModalOpen(false);
  };

  const exportData = () => {
    const csvContent = [
      ['Bütçe Kodu', 'Bütçe Adı', 'Tip', 'Kategori', 'Departman', 'Sorumlu', 'Mali Yıl', 'Periyot', 'Toplam Bütçe', 'Harcanan', 'Kalan', 'Onay Durumu', 'Şube', 'Şirket'],
      ...filteredBudgets.map(b => [
        b.budgetCode,
        b.budgetName,
        getBudgetTypeLabel(b.budgetType),
        b.budgetCategory,
        b.departmentName,
        b.responsiblePersonName,
        b.fiscalYear.toString(),
        getPeriodLabel(b.budgetPeriod),
        b.totalBudgetAmount.toString(),
        b.spentAmount.toString(),
        b.remainingAmount.toString(),
        getApprovalStatusLabel(b.approvalStatus),
        b.branchCode,
        b.companyCode
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `butce_tanimları_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleSelectAll = () => {
    if (selectedBudgets.length === currentItems.length) {
      setSelectedBudgets([]);
    } else {
      setSelectedBudgets(currentItems.map(item => item.id));
    }
  };

  const handleSelectBudget = (budgetId: string) => {
    setSelectedBudgets(prev => 
      prev.includes(budgetId) 
        ? prev.filter(id => id !== budgetId)
        : [...prev, budgetId]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              )}
              <span className={`text-xs font-medium ${
                notification.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Bütçe Tanımları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Bütçe planlaması ve takibi</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                  }`}
                >
                  Kart Görünümü
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                  }`}
                >
                  Tablo Görünümü
                </button>
              </div>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV İndir
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Bütçe Tanımı
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Bütçe</p>
              <p className="text-lg font-semibold text-gray-900">{budgets.length}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Onaylanan</p>
              <p className="text-lg font-semibold text-gray-900">
                {budgets.filter(b => b.approvalStatus === 'APPROVED').length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Onay Bekleyen</p>
              <p className="text-lg font-semibold text-gray-900">
                {budgets.filter(b => b.approvalStatus === 'PENDING').length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Bütçe</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(budgets.reduce((sum, b) => sum + b.totalBudgetAmount, 0))}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Harcanan</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(budgets.reduce((sum, b) => sum + b.spentAmount, 0))}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Bütçe adı, kodu veya kategori..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Tipler</option>
              <option value="REVENUE">Gelir</option>
              <option value="EXPENSE">Gider</option>
              <option value="INVESTMENT">Yatırım</option>
              <option value="OPERATIONAL">Operasyonel</option>
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Durumlar</option>
              <option value="DRAFT">Taslak</option>
              <option value="PENDING">Onay Bekliyor</option>
              <option value="APPROVED">Onaylandı</option>
              <option value="REJECTED">Reddedildi</option>
              <option value="REVISION">Revizyon</option>
            </select>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Periyotlar</option>
              <option value="MONTHLY">Aylık</option>
              <option value="QUARTERLY">Üç Aylık</option>
              <option value="ANNUAL">Yıllık</option>
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Yıllar</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Departmanlar</option>
              <option value="Pazarlama Departmanı">Pazarlama</option>
              <option value="İnsan Kaynakları">İnsan Kaynakları</option>
              <option value="Bilgi İşlem">Bilgi İşlem</option>
              <option value="Satış Departmanı">Satış</option>
              <option value="Operasyon">Operasyon</option>
              <option value="Ar-Ge">Ar-Ge</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredBudgets.length} bütçe listeleniyor
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
              {currentItems.map((budget) => (
                <div key={budget.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-medium ${getBudgetTypeColor(budget.budgetType)}`}>
                        {getBudgetTypeLabel(budget.budgetType)}
                      </span>
                      <span className={`text-xs font-medium ${getApprovalStatusColor(budget.approvalStatus)}`}>
                        {getApprovalStatusLabel(budget.approvalStatus)}
                      </span>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(budget)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(budget.id)}
                        disabled={isLoading}
                        className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <h3 className="font-medium text-gray-900 text-sm mb-0.5">{budget.budgetName}</h3>
                    <p className="text-xs text-gray-600 font-mono">{budget.budgetCode}</p>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center text-gray-600">
                        {getBudgetTypeIcon(budget.budgetType)}
                        <span className="ml-1">{budget.budgetCategory}</span>
                      </div>
                      <span className="text-gray-600">{budget.fiscalYear}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{getPeriodLabel(budget.budgetPeriod)}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Building2 className="w-3 h-3 mr-1" />
                      <span>{budget.departmentName}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Users className="w-3 h-3 mr-1" />
                      <span>{budget.responsiblePersonName}</span>
                    </div>
                  </div>

                  {/* Budget Progress */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Bütçe Kullanımı</span>
                      <span>{getUtilizationPercentage(budget.spentAmount, budget.totalBudgetAmount).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${getUtilizationColor(getUtilizationPercentage(budget.spentAmount, budget.totalBudgetAmount))}`}
                        style={{ width: `${Math.min(getUtilizationPercentage(budget.spentAmount, budget.totalBudgetAmount), 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 mt-1">
                      <span>Harcanan: {formatCurrency(budget.spentAmount)}</span>
                      <span>Toplam: {formatCurrency(budget.totalBudgetAmount)}</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500">
                    <p>Kalan: {formatCurrency(budget.remainingAmount)}</p>
                    <p className="mt-1">
                      Başlangıç: {new Date(budget.startDate).toLocaleDateString('tr-TR')}
                    </p>
                    <p className="mt-1">
                      Bitiş: {new Date(budget.endDate).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <input
                          type="checkbox"
                          checked={selectedBudgets.length === currentItems.length && currentItems.length > 0}
                          onChange={handleSelectAll}
                          className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                        />
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bütçe Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tip & Kategori
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Finansal Durum
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sorumlu & Departman
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Onay Durumu
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tarih Aralığı
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((budget) => (
                      <tr key={budget.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedBudgets.includes(budget.id)}
                            onChange={() => handleSelectBudget(budget.id)}
                            className="h-4 w-4 text-slate-600 focus:ring-slate-500 border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {budget.budgetName}
                            </div>
                            <div className="text-xs text-gray-500 font-mono">
                              {budget.budgetCode}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {budget.fiscalYear} - {getPeriodLabel(budget.budgetPeriod)}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              {getBudgetTypeIcon(budget.budgetType)}
                              <span className={`ml-1 font-medium ${getBudgetTypeColor(budget.budgetType)}`}>
                                {getBudgetTypeLabel(budget.budgetType)}
                              </span>
                            </div>
                            <div className="text-xs text-gray-600">
                              {budget.budgetCategory}
                            </div>
                            <div className="text-xs text-gray-500">
                              {budget.budgetSubCategory}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="mb-1">
                              <span className="font-medium">Toplam: {formatCurrency(budget.totalBudgetAmount)}</span>
                            </div>
                            <div className="mb-1">
                              <span className="text-xs text-red-600">
                                Harcanan: {formatCurrency(budget.spentAmount)}
                              </span>
                            </div>
                            <div className="mb-1">
                              <span className="text-xs text-green-600">
                                Kalan: {formatCurrency(budget.remainingAmount)}
                              </span>
                            </div>
                            <div className="w-24 bg-gray-200 rounded-full h-1.5">
                              <div 
                                className={`h-1.5 rounded-full ${getUtilizationColor(getUtilizationPercentage(budget.spentAmount, budget.totalBudgetAmount))}`}
                                style={{ width: `${Math.min(getUtilizationPercentage(budget.spentAmount, budget.totalBudgetAmount), 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <Users className="w-3 h-3 mr-1 text-gray-400" />
                              <span className="text-xs">{budget.responsiblePersonName}</span>
                            </div>
                            <div className="flex items-center">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              <span className="text-xs">{budget.departmentName}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`text-xs font-medium ${getApprovalStatusColor(budget.approvalStatus)}`}>
                            {getApprovalStatusLabel(budget.approvalStatus)}
                          </span>
                          {budget.approvedBy && (
                            <div className="text-xs text-gray-500 mt-1">
                              Onaylayan: {budget.approvedBy}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="text-xs">
                              Başlangıç: {new Date(budget.startDate).toLocaleDateString('tr-TR')}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Bitiş: {new Date(budget.endDate).toLocaleDateString('tr-TR')}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(budget)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 mr-2 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(budget.id)}
                            disabled={isLoading}
                            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded-lg shadow-sm px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredBudgets.length)}</span> arası, 
                toplam <span className="font-medium">{filteredBudgets.length}</span> bütçe gösteriliyor
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 border border-gray-300 rounded-md text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-xs text-gray-700">
                  Sayfa {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 border border-gray-300 rounded-md text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <BudgetModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingBudget}
          loading={isLoading}
          errors={formErrors}
        />
      </div>
    </div>
  );
};

export default BudgetDefinitionPage;