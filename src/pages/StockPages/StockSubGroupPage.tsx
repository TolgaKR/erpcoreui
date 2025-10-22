import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit, Trash2, Filter, Download, AlertCircle, 
  CheckCircle, Package, Building, Users, Calendar, MoreVertical,
  RefreshCw, Layers, Tag, X
} from 'lucide-react';
import StockSubGroupModal, { StockSubGroupFormData } from '../../modals/stock/StockSubGroupModal';

// TypeScript interface matching your Java DTO
interface StockSubGroupResponse {
  id: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string;
  mainGroupCode: string;
  name: string;
  branchCode: string;
  companyCode: string;
}

interface MainGroup {
  code: string;
  name: string;
}

interface FormErrors {
  [key: string]: string;
}

// DTO tipine uygun mock kategori tipi ve state
interface StockCategoryResponse {
  id: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string; // LocalDateTime yerine string (mock için)
  code: string;
  name: string;
  branchCode: string;
  companyCode: string;
}

const StockSubGroupPage: React.FC = () => {
  const [subGroups, setSubGroups] = useState<StockSubGroupResponse[]>([]);
  const [filteredSubGroups, setFilteredSubGroups] = useState<StockSubGroupResponse[]>([]);
  const [mainGroups, setMainGroups] = useState<MainGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMainGroup, setSelectedMainGroup] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubGroup, setEditingSubGroup] = useState<StockSubGroupResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [showDetails, setShowDetails] = useState<string | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categories] = useState<StockCategoryResponse[]>([
    {
      id: '1',
      menuId: 'MN-CTG-001',
      mainMenuId: 'MAIN-STK-001',
      createdUserId: 'USER-001',
      createdAt: '2024-01-15T10:30:00',
      code: 'CTG-ELC',
      name: 'Elektronik Kategorisi',
      branchCode: 'BR001',
      companyCode: 'COMP001',
    },
    {
      id: '2',
      menuId: 'MN-CTG-002',
      mainMenuId: 'MAIN-STK-002',
      createdUserId: 'USER-002',
      createdAt: '2024-01-16T14:20:00',
      code: 'CTG-FUR',
      name: 'Mobilya Kategorisi',
      branchCode: 'BR002',
      companyCode: 'COMP002',
    },
    {
      id: '3',
      menuId: 'MN-CTG-003',
      mainMenuId: 'MAIN-STK-003',
      createdUserId: 'USER-003',
      createdAt: '2024-01-17T09:15:00',
      code: 'CTG-CLT',
      name: 'Giyim Kategorisi',
      branchCode: 'BR003',
      companyCode: 'COMP003',
    },
  ]);

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Mock main groups data
  useEffect(() => {
    const mockMainGroups: MainGroup[] = [
      { code: 'SMG-ELC', name: 'Elektronik Ürünleri' },
      { code: 'SMG-FUR', name: 'Mobilya ve Dekorasyon' },
      { code: 'SMG-CLT', name: 'Giyim ve Tekstil' },
      { code: 'SMG-FOD', name: 'Gıda ve İçecek' },
      { code: 'SMG-AUT', name: 'Otomotiv Yedek Parça' },
      { code: 'SMG-HLT', name: 'Sağlık ve Kozmetik' },
      { code: 'SMG-SPR', name: 'Spor ve Outdoor' },
      { code: 'SMG-BOK', name: 'Kitap ve Kırtasiye' }
    ];
    setMainGroups(mockMainGroups);
  }, []);

  // Mock sub groups data
  useEffect(() => {
    const mockData: StockSubGroupResponse[] = [
      {
        id: '1',
        menuId: 'MN-SSG-001',
        mainMenuId: 'MAIN-STK-001',
        createdUserId: 'USER-001',
        createdAt: '2024-01-15T10:30:00',
        mainGroupCode: 'SMG-ELC',
        name: 'Akıllı Telefonlar',
        branchCode: 'BR001',
        companyCode: 'COMP001'
      },
      {
        id: '2',
        menuId: 'MN-SSG-002',
        mainMenuId: 'MAIN-STK-001',
        createdUserId: 'USER-002',
        createdAt: '2024-01-16T14:20:00',
        mainGroupCode: 'SMG-ELC',
        name: 'Laptop ve Bilgisayar',
        branchCode: 'BR001',
        companyCode: 'COMP001'
      },
      {
        id: '3',
        menuId: 'MN-SSG-003',
        mainMenuId: 'MAIN-STK-002',
        createdUserId: 'USER-001',
        createdAt: '2024-01-17T09:15:00',
        mainGroupCode: 'SMG-FUR',
        name: 'Yatak Odası Takımları',
        branchCode: 'BR002',
        companyCode: 'COMP001'
      },
      {
        id: '4',
        menuId: 'MN-SSG-004',
        mainMenuId: 'MAIN-STK-002',
        createdUserId: 'USER-003',
        createdAt: '2024-01-18T11:45:00',
        mainGroupCode: 'SMG-FUR',
        name: 'Oturma Grupları',
        branchCode: 'BR002',
        companyCode: 'COMP001'
      },
      {
        id: '5',
        menuId: 'MN-SSG-005',
        mainMenuId: 'MAIN-STK-003',
        createdUserId: 'USER-002',
        createdAt: '2024-01-19T16:30:00',
        mainGroupCode: 'SMG-CLT',
        name: 'Erkek Giyim',
        branchCode: 'BR003',
        companyCode: 'COMP002'
      },
      {
        id: '6',
        menuId: 'MN-SSG-006',
        mainMenuId: 'MAIN-STK-003',
        createdUserId: 'USER-004',
        createdAt: '2024-01-20T08:15:00',
        mainGroupCode: 'SMG-CLT',
        name: 'Kadın Giyim',
        branchCode: 'BR003',
        companyCode: 'COMP002'
      },
      {
        id: '7',
        menuId: 'MN-SSG-007',
        mainMenuId: 'MAIN-STK-001',
        createdUserId: 'USER-001',
        createdAt: '2024-01-21T13:20:00',
        mainGroupCode: 'SMG-FOD',
        name: 'Süt Ürünleri',
        branchCode: 'BR001',
        companyCode: 'COMP003'
      },
      {
        id: '8',
        menuId: 'MN-SSG-008',
        mainMenuId: 'MAIN-STK-002',
        createdUserId: 'USER-003',
        createdAt: '2024-01-22T10:45:00',
        mainGroupCode: 'SMG-FOD',
        name: 'Çikolata ve Şekerleme',
        branchCode: 'BR001',
        companyCode: 'COMP003'
      },
      {
        id: '9',
        menuId: 'MN-SSG-009',
        mainMenuId: 'MAIN-STK-003',
        createdUserId: 'USER-002',
        createdAt: '2024-01-23T15:10:00',
        mainGroupCode: 'SMG-AUT',
        name: 'Motor Yağları',
        branchCode: 'BR002',
        companyCode: 'COMP001'
      },
      {
        id: '10',
        menuId: 'MN-SSG-010',
        mainMenuId: 'MAIN-STK-001',
        createdUserId: 'USER-004',
        createdAt: '2024-01-24T12:30:00',
        mainGroupCode: 'SMG-HLT',
        name: 'Cilt Bakım Ürünleri',
        branchCode: 'BR003',
        companyCode: 'COMP002'
      }
    ];
    setSubGroups(mockData);
    setFilteredSubGroups(mockData);
  }, []);

  // Validation function
  const validateForm = (formData: StockSubGroupFormData): boolean => {
    const errors: FormErrors = {};

    if (!formData.menuId.trim()) errors.menuId = 'Menu ID gereklidir';
    if (!formData.mainMenuId.trim()) errors.mainMenuId = 'Ana Menu ID gereklidir';
    if (!formData.createdUserId.trim()) errors.createdUserId = 'Oluşturan Kullanıcı ID gereklidir';
    if (!formData.mainGroupCode.trim()) errors.mainGroupCode = 'Ana grup kodu gereklidir';
    if (!formData.name.trim()) errors.name = 'Alt grup adı gereklidir';
    if (!formData.branchCode.trim()) errors.branchCode = 'Şube kodu gereklidir';
    if (!formData.companyCode.trim()) errors.companyCode = 'Şirket kodu gereklidir';

    // Check if name already exists in the same main group (excluding current editing item)
    const existingName = subGroups.find(group => 
      group.name.toLowerCase() === formData.name.toLowerCase() && 
      group.mainGroupCode === formData.mainGroupCode &&
      group.id !== editingSubGroup?.id
    );
    if (existingName) {
      errors.name = 'Bu ana grupta aynı isimde alt grup zaten mevcut';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Filtering
  useEffect(() => {
    const filtered = subGroups.filter(group => {
      return (
        (group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         group.mainGroupCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         group.menuId.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedMainGroup === '' || group.mainGroupCode === selectedMainGroup) &&
        (selectedBranch === '' || group.branchCode === selectedBranch) &&
        (selectedCompany === '' || group.companyCode === selectedCompany)
      );
    });
    setFilteredSubGroups(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedMainGroup, selectedBranch, selectedCompany, subGroups]);

  // Pagination
  const totalPages = Math.ceil(filteredSubGroups.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredSubGroups.slice(startIndex, endIndex);

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSubmit = async (formData: StockSubGroupFormData) => {
    if (!validateForm(formData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (editingSubGroup) {
        const updatedSubGroup: StockSubGroupResponse = {
          ...editingSubGroup,
          ...formData,
          createdAt: new Date().toISOString()
        };
        setSubGroups(prev => prev.map(g => g.id === editingSubGroup.id ? updatedSubGroup : g));
        showNotification('success', 'Stok alt grubu başarıyla güncellendi');
      } else {
        const newSubGroup: StockSubGroupResponse = {
          id: Date.now().toString(),
          ...formData,
          createdAt: new Date().toISOString()
        };
        setSubGroups(prev => [newSubGroup, ...prev]);
        showNotification('success', 'Yeni stok alt grubu başarıyla eklendi');
      }
      
      resetForm();
    } catch {
      showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (subGroup: StockSubGroupResponse) => {
    setEditingSubGroup(subGroup);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu stok alt grubunu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setSubGroups(prev => prev.filter(g => g.id !== id));
        showNotification('success', 'Stok alt grubu başarıyla silindi');
      } catch {
        showNotification('error', 'Silme işlemi sırasında bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setFormErrors({});
    setEditingSubGroup(null);
    setIsModalOpen(false);
  };

  const exportData = () => {
    const csvContent = [
      ['Alt Grup Adı', 'Ana Grup Kodu', 'Menu ID', 'Ana Menu ID', 'Şube Kodu', 'Şirket Kodu', 'Oluşturan', 'Oluşturma Tarihi'],
      ...filteredSubGroups.map(g => [
        g.name,
        g.mainGroupCode,
        g.menuId,
        g.mainMenuId,
        g.branchCode,
        g.companyCode,
        g.createdUserId,
        new Date(g.createdAt).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_alt_grup_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getMainGroupName = (code: string) => {
    const mainGroup = mainGroups.find(mg => mg.code === code);
    return mainGroup ? mainGroup.name : code;
  };

  const getSubGroupIcon = (mainGroupCode: string, subGroupName: string) => {
    const lowerName = subGroupName.toLowerCase();
    const lowerMainGroup = mainGroupCode.toLowerCase();
    
    if (lowerMainGroup.includes('elc')) {
      if (lowerName.includes('telefon')) return '📱';
      if (lowerName.includes('laptop') || lowerName.includes('bilgisayar')) return '💻';
      return '🔌';
    }
    if (lowerMainGroup.includes('fur')) {
      if (lowerName.includes('yatak')) return '🛏️';
      if (lowerName.includes('oturma')) return '🛋️';
      return '🪑';
    }
    if (lowerMainGroup.includes('clt')) {
      if (lowerName.includes('erkek')) return '👔';
      if (lowerName.includes('kadın')) return '👗';
      return '👕';
    }
    if (lowerMainGroup.includes('fod')) {
      if (lowerName.includes('süt')) return '🥛';
      if (lowerName.includes('çikolata')) return '🍫';
      return '🍕';
    }
    if (lowerMainGroup.includes('aut')) return '🛢️';
    if (lowerMainGroup.includes('hlt')) return '🧴';
    if (lowerMainGroup.includes('spr')) return '⚽';
    if (lowerMainGroup.includes('bok')) return '📚';
    return '📦';
  };

  // Group sub groups by main group for grid view
  const groupedSubGroups = currentItems.reduce((acc, subGroup) => {
    const mainGroupCode = subGroup.mainGroupCode;
    if (!acc[mainGroupCode]) {
      acc[mainGroupCode] = [];
    }
    acc[mainGroupCode].push(subGroup);
    return acc;
  }, {} as Record<string, StockSubGroupResponse[]>);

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
              <h1 className="text-lg font-semibold text-gray-900">Stok Alt Grupları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Ana gruplara bağlı alt kategorileri yönetin</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Yenile
              </button>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="inline-flex items-center px-3 py-1.5 border border-slate-600 text-slate-700 rounded-md shadow-sm text-xs font-medium bg-white hover:bg-slate-50"
              >
                <Tag className="w-3 h-3 mr-1" />
                Kategorileri Gör
              </button>
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'grid' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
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
                Yeni Alt Grup
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Layers className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Toplam Alt Grup</p>
                <p className="text-lg font-semibold text-gray-900">{subGroups.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Package className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Ana Grup Sayısı</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(subGroups.map(g => g.mainGroupCode)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Building className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Aktif Şubeler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(subGroups.map(g => g.branchCode)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded-lg">
                <Filter className="w-4 h-4 text-slate-600" />
              </div>
              <div className="ml-3">
                <p className="text-xs text-gray-600">Filtrelenmiş</p>
                <p className="text-lg font-semibold text-gray-900">{filteredSubGroups.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Alt grup adı, ana grup kodu ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
            <select
              value={selectedMainGroup}
              onChange={(e) => setSelectedMainGroup(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Ana Gruplar</option>
              {mainGroups.map(mg => (
                <option key={mg.code} value={mg.code}>{mg.name}</option>
              ))}
            </select>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Şubeler</option>
              <option value="BR001">Şube 001</option>
              <option value="BR002">Şube 002</option>
              <option value="BR003">Şube 003</option>
            </select>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">Tüm Şirketler</option>
              <option value="COMP001">Şirket 001</option>
              <option value="COMP002">Şirket 002</option>
              <option value="COMP003">Şirket 003</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredSubGroups.length} alt grup listeleniyor
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'grid' ? (
          <>
            {/* Grid View - Grouped by Main Group */}
            <div className="space-y-6 mb-4">
              {Object.entries(groupedSubGroups).map(([mainGroupCode, subGroupList]) => (
                <div key={mainGroupCode} className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex items-center mb-4 pb-3 border-b border-gray-200">
                    <div className="p-1.5 bg-slate-100 rounded-lg mr-3">
                      <Package className="w-4 h-4 text-slate-600" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-gray-900">{getMainGroupName(mainGroupCode)}</h2>
                      <p className="text-xs text-gray-600 font-mono">{mainGroupCode}</p>
                    </div>
                    <div className="ml-auto">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {subGroupList.length} Alt Grup
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {subGroupList.map((subGroup) => (
                      <div key={subGroup.id} className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors relative">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center">
                            <div className="text-xl mr-2">
                              {getSubGroupIcon(subGroup.mainGroupCode, subGroup.name)}
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900 text-sm">{subGroup.name}</h3>
                              <p className="text-xs text-gray-600 font-mono">{subGroup.menuId}</p>
                            </div>
                          </div>
                          <div className="relative">
                            <button
                              onClick={() => setShowDetails(showDetails === subGroup.id ? null : subGroup.id)}
                              className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-200"
                            >
                              <MoreVertical className="w-3 h-3" />
                            </button>
                            {showDetails === subGroup.id && (
                              <div className="absolute right-0 top-6 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-[100px]">
                                <button
                                  onClick={() => {
                                    handleEdit(subGroup);
                                    setShowDetails(null);
                                  }}
                                  className="flex items-center w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                                >
                                  <Edit className="w-3 h-3 mr-2" />
                                  Düzenle
                                </button>
                                <button
                                  onClick={() => {
                                    handleDelete(subGroup.id);
                                    setShowDetails(null);
                                  }}
                                  className="flex items-center w-full px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"
                                >
                                  <Trash2 className="w-3 h-3 mr-2" />
                                  Sil
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1 text-xs text-gray-600">
                          <div className="flex items-center">
                            <Building className="w-3 h-3 mr-1" />
                            <span>Şube: {subGroup.branchCode}</span>
                          </div>
                          <div className="flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            <span>Şirket: {subGroup.companyCode}</span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            <span>{new Date(subGroup.createdAt).toLocaleDateString('tr-TR')}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State for Grid */}
            {Object.keys(groupedSubGroups).length === 0 && (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <Package className="w-12 h-12 mx-auto" />
                </div>
                <h3 className="text-base font-medium text-gray-900 mb-2">Hiç alt grup bulunamadı</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {searchTerm || selectedMainGroup || selectedBranch || selectedCompany
                    ? 'Arama kriterlerinizi değiştirmeyi deneyin.'
                    : 'Başlamak için ilk alt grubunuzu oluşturun.'
                  }
                </p>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Yeni Alt Grup Ekle
                </button>
              </div>
            )}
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
                        Alt Grup Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ana Grup
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Menu Bilgileri
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Organizasyon
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturma Bilgisi
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.length > 0 ? (
                      currentItems.map((subGroup) => (
                        <tr key={subGroup.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {subGroup.name}
                              </div>
                              <div className="text-xs text-gray-500 font-mono">
                                {subGroup.menuId}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="font-medium">{getMainGroupName(subGroup.mainGroupCode)}</div>
                              <div className="text-xs text-gray-500 font-mono">
                                {subGroup.mainGroupCode}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="font-medium">{subGroup.menuId}</div>
                              <div className="text-xs text-gray-500">
                                Ana Menu: {subGroup.mainMenuId}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="flex items-center mb-1">
                                <Building className="w-3 h-3 mr-1 text-gray-400" />
                                Şube: {subGroup.branchCode}
                              </div>
                              <div className="flex items-center">
                                <Users className="w-3 h-3 mr-1 text-gray-400" />
                                Şirket: {subGroup.companyCode}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="flex items-center mb-1">
                                <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                                {new Date(subGroup.createdAt).toLocaleDateString('tr-TR')}
                              </div>
                              <div className="text-xs text-gray-500">
                                Oluşturan: {subGroup.createdUserId}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(subGroup)}
                              disabled={isLoading}
                              className="text-gray-500 hover:text-gray-700 mr-2 disabled:opacity-50"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDelete(subGroup.id)}
                              disabled={isLoading}
                              className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center">
                          <div className="text-gray-400 mb-4">
                            <Layers className="w-12 h-12 mx-auto" />
                          </div>
                          <h3 className="text-base font-medium text-gray-900 mb-2">Hiç alt grup bulunamadı</h3>
                          <p className="text-sm text-gray-600 mb-4">
                            {searchTerm || selectedMainGroup || selectedBranch || selectedCompany
                              ? 'Arama kriterlerinizi değiştirmeyi deneyin.'
                              : 'Başlamak için ilk alt grubunuzu oluşturun.'
                            }
                          </p>
                          <button
                            onClick={() => setIsModalOpen(true)}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Yeni Alt Grup Ekle
                          </button>
                        </td>
                      </tr>
                    )}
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
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredSubGroups.length)}</span> arası, 
                toplam <span className="font-medium">{filteredSubGroups.length}</span> alt grup gösteriliyor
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
        <StockSubGroupModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingSubGroup}
          loading={isLoading}
          errors={formErrors}
          mainGroups={mainGroups}
        />

        {isCategoryModalOpen && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-[100000]">
            <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-md bg-white">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-medium text-gray-900">Stok Kategorileri</h3>
                <button
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Menu ID</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Main Menu ID</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created User</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="px-3 py-2 text-xs font-mono">{cat.id}</td>
                        <td className="px-3 py-2 text-xs">{cat.menuId}</td>
                        <td className="px-3 py-2 text-xs">{cat.mainMenuId}</td>
                        <td className="px-3 py-2 text-xs">{cat.createdUserId}</td>
                        <td className="px-3 py-2 text-xs">{cat.createdAt}</td>
                        <td className="px-3 py-2 text-xs font-mono">{cat.code}</td>
                        <td className="px-3 py-2 text-xs">{cat.name}</td>
                        <td className="px-3 py-2 text-xs">{cat.branchCode}</td>
                        <td className="px-3 py-2 text-xs">{cat.companyCode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockSubGroupPage;