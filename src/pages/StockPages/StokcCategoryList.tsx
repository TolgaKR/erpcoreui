import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2, Tag,
  Building2, Download, AlertCircle, CheckCircle, 
  Users, TrendingUp, Calendar, User
} from 'lucide-react';
import StockCategoryModal, { StockCategoryFormData, StockCategoryResponse } from '../../modals/stock/StockCategoryModal';



const StockCategoryList: React.FC = () => {
  const [categories, setCategories] = useState<StockCategoryResponse[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<StockCategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<StockCategoryResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  // Mock data
  const mockCategories: StockCategoryResponse[] = [
    {
      id: 'uuid-1',
      menuId: 'menu-001',
      mainMenuId: 'main-menu-001',
      createdUserId: 'user-001',
      createdAt: '2023-12-01T10:30:00',
      code: 'ELK001',
      name: 'Elektronik Ürünler',
      branchCode: '001',
      companyCode: '001'
    },
    {
      id: 'uuid-2',
      menuId: 'menu-002',
      mainMenuId: 'main-menu-001',
      createdUserId: 'user-002',
      createdAt: '2023-12-02T14:15:00',
      code: 'TEK001',
      name: 'Tekstil Ürünleri',
      branchCode: '001',
      companyCode: '001'
    },
    {
      id: 'uuid-3',
      menuId: 'menu-003',
      mainMenuId: 'main-menu-001',
      createdUserId: 'user-001',
      createdAt: '2023-12-03T09:45:00',
      code: 'OTO001',
      name: 'Otomotiv Yedek Parça',
      branchCode: '002',
      companyCode: '001'
    },
    {
      id: 'uuid-4',
      menuId: 'menu-004',
      mainMenuId: 'main-menu-001',
      createdUserId: 'user-003',
      createdAt: '2023-12-04T16:20:00',
      code: 'EV001',
      name: 'Ev & Yaşam',
      branchCode: '001',
      companyCode: '002'
    },
    {
      id: 'uuid-5',
      menuId: 'menu-005',
      mainMenuId: 'main-menu-001',
      createdUserId: 'user-002',
      createdAt: '2023-12-05T11:10:00',
      code: 'SAN001',
      name: 'Sanayi Malzemeleri',
      branchCode: '001',
      companyCode: '001'
    }
  ];

  useEffect(() => {
    const loadCategories = async () => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setCategories(mockCategories);
        setFilteredCategories(mockCategories);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCategories();
  }, []);

  // Filtering
  useEffect(() => {
    const filtered = categories.filter(category => {
      return (
        (category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         category.code.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedBranch === '' || category.branchCode === selectedBranch) &&
        (selectedCompany === '' || category.companyCode === selectedCompany)
      );
    });
    setFilteredCategories(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedBranch, selectedCompany, categories]);

  // Pagination
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredCategories.slice(startIndex, endIndex);



  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Event Handlers
  const handleModalSubmit = async (formData: StockCategoryFormData) => {
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (editingCategory) {
        const updatedCategory: StockCategoryResponse = {
          ...editingCategory,
          ...formData
        };
        setCategories(prev => prev.map(c => c.id === editingCategory.id ? updatedCategory : c));
        showNotification('success', 'Kategori güncellendi');
      } else {
        const newCategory: StockCategoryResponse = {
          id: Date.now().toString(),
          ...formData,
          createdAt: new Date().toISOString()
        };
        setCategories(prev => [newCategory, ...prev]);
        showNotification('success', 'Yeni kategori eklendi');
      }
      
      setIsModalOpen(false);
      setEditingCategory(null);
    } catch {
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category: StockCategoryResponse) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setCategories(prev => prev.filter(c => c.id !== id));
        showNotification('success', 'Kategori silindi');
      } catch {
        showNotification('error', 'Silme işlemi sırasında hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };



  const exportData = () => {
    const csvContent = [
      ['Kategori Kodu', 'Kategori Adı', 'Şube', 'Şirket', 'Oluşturan', 'Oluşturma Tarihi'],
      ...filteredCategories.map(c => [
        c.code,
        c.name,
        c.branchCode,
        c.companyCode,
        c.createdUserId,
        new Date(c.createdAt).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `kategori_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };



  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Kategorileri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok kategorilerini yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Tablo
                </button>
              </div>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Kategori
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Tag className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şube</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(categories.map(c => c.branchCode)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Users className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şirket</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(categories.map(c => c.companyCode)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Bu Ay</p>
                <p className="text-lg font-semibold text-gray-900">
                  {categories.filter(c => 
                    new Date(c.createdAt).getMonth() === new Date().getMonth()
                  ).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Kategori ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şubeler</option>
              <option value="001">Şube 001</option>
              <option value="002">Şube 002</option>
              <option value="003">Şube 003</option>
            </select>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şirketler</option>
              <option value="001">Şirket 001</option>
              <option value="002">Şirket 002</option>
              <option value="003">Şirket 003</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredCategories.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {currentItems.map((category) => (
                <div key={category.id} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <div className="p-1 bg-slate-100 rounded border border-slate-200 mr-2">
                        <Tag className="w-3 h-3 text-slate-600" />
                      </div>
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        Kategori
                      </span>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(category)}
                        disabled={isLoading}
                        className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 font-mono mb-1">{category.code}</p>
                    <h3 className="font-medium text-gray-900 text-sm leading-tight">{category.name}</h3>
                  </div>

                  <div className="space-y-1 mb-3">
                    <div className="flex items-center text-xs text-gray-600">
                      <Building2 className="w-3 h-3 mr-1" />
                      <span>Şube: {category.branchCode}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Users className="w-3 h-3 mr-1" />
                      <span>Şirket: {category.companyCode}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <User className="w-3 h-3 mr-1" />
                      <span>Oluşturan: {category.createdUserId}</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 border-t pt-2">
                    <p>{new Date(category.createdAt).toLocaleDateString('tr-TR')}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Table View */}
            <div className="bg-white rounded border overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kategori Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Organizasyon
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturan
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tarih
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((category) => (
                      <tr key={category.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-1 bg-slate-100 rounded mr-3">
                              <Tag className="w-3 h-3 text-slate-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {category.code}
                              </div>
                              <div className="text-xs text-gray-500">
                                {category.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              Şube: {category.branchCode}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-3 h-3 mr-1 text-gray-400" />
                              Şirket: {category.companyCode}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center">
                              <User className="w-3 h-3 mr-1 text-gray-400" />
                              {category.createdUserId}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                              {new Date(category.createdAt).toLocaleDateString('tr-TR')}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(category)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(category.id)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50"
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
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredCategories.length)}</span> arası, 
                toplam <span className="font-medium">{filteredCategories.length}</span> kayıt
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-xs text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 border rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sonraki
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        <StockCategoryModal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleModalSubmit}
          editingCategory={editingCategory}
          isLoading={isLoading}
        />

        {/* Empty State */}
        {filteredCategories.length === 0 && !isLoading && (
          <div className="bg-white rounded border p-8 text-center">
            <div className="text-gray-400 mb-3">
              <Tag className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">Kategori bulunamadı</h3>
            <p className="text-xs text-gray-600 mb-4">
              {searchTerm || selectedBranch || selectedCompany
                ? 'Arama kriterlerinizi değiştirin.'
                : 'İlk kategoriyi oluşturun.'
              }
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              Yeni Kategori
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded border p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-sm text-gray-600">Kategoriler yükleniyor...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockCategoryList;