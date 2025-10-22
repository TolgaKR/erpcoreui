import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Filter, Edit, Trash2, Calculator, Building2, Hash, Download, AlertCircle, CheckCircle, Users, X, User, Calendar
} from 'lucide-react';
import CostMainGroupModal from '../../modals/cost/CostMainGroupModal';
import { CostMainGroupResponseDto, CostMainGroupRequestDto } from '../../types/costMainGroup';
import { CostMainGroupService } from '../../services/costMainGroupService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

interface Filters {
  search: string;
  status: string;
  branchId: string;
  companyId: string;
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}

const ITEMS_PER_PAGE = 8;

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('tr-TR');
};

const NotificationComponent = ({ notification, onClose }: { notification: Notification; onClose: () => void }) => (
  <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm transition-all ${
    notification.type === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : 'bg-red-50 border-red-200 text-red-800'
  }`}>
    <div className="flex items-center">
      {notification.type === 'success' ? (
        <CheckCircle className="w-4 h-4 mr-2" />
      ) : (
        <AlertCircle className="w-4 h-4 mr-2" />
      )}
      <span>{notification.message}</span>
      <button onClick={onClose} className="ml-2 text-gray-500 hover:text-gray-700">
        <X className="w-3 h-3" />
      </button>
    </div>
  </div>
);

const CostGroupManagement = () => {
  const { user } = useAuth();
  const [costMainGroups, setCostMainGroups] = useState<CostMainGroupResponseDto[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<CostMainGroupResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<CostMainGroupResponseDto | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Get company and branch ID from user token
  const companyId = user?.companyId || '';

  const [filters, setFilters] = useState<Filters>({
    search: '',
    status: '',
    branchId: '',
    companyId: ''
  });

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchCostMainGroups = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await CostMainGroupService.getAllCostMainGroupsByCompany(companyId);
      const arr = Array.isArray(data) ? data : [];
      setCostMainGroups(arr);
      setFilteredGroups(arr);
    } catch (error) {
      console.error('Error fetching cost main groups:', error);
      showNotification('error', 'Maliyet ana grupları yüklenirken bir hata oluştu.');
      setCostMainGroups([]);
      setFilteredGroups([]);
    } finally {
      setIsLoading(false);
    }
  }, [companyId, showNotification]);

  useEffect(() => {
    fetchCostMainGroups();
  }, [fetchCostMainGroups]);

  useEffect(() => {
    const filtered = costMainGroups.filter(group => {
      const matchesSearch = !filters.search ||
        group.mainGroupName.toLowerCase().includes(filters.search.toLowerCase()) ||
        group.mainGroupCode.toLowerCase().includes(filters.search.toLowerCase());

      const matchesStatus = !filters.status ||
        (filters.status === 'ACTIVE' && group.isActive) ||
        (filters.status === 'INACTIVE' && !group.isActive);
      const matchesBranch = !filters.branchId || group.branchId === filters.branchId;
      const matchesCompany = !filters.companyId || group.companyId === filters.companyId;

      return matchesSearch && matchesStatus && matchesBranch && matchesCompany;
    });

    setFilteredGroups(filtered);
    setCurrentPage(1);
  }, [filters, costMainGroups]);

  const totalPages = Math.ceil(filteredGroups.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredGroups.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const validateForm = (formData: CostMainGroupRequestDto): FormErrors => {
    const errors: FormErrors = {};
    if (!formData.mainGroupCode.trim()) errors.mainGroupCode = 'Ana Grup Kodu gereklidir';
    if (!formData.mainGroupName.trim()) errors.mainGroupName = 'Ana Grup Adı gereklidir';
    if (!formData.companyId.trim()) errors.companyId = 'Şirket ID gereklidir';
    if (!formData.branchId.trim()) errors.branchId = 'Şube ID gereklidir';
    return errors;
  };

  const resetForm = () => {
    setFormErrors({});
    setEditingGroup(null);
    setIsModalOpen(false);
  };

  const handleSubmit = async (formData: CostMainGroupRequestDto) => {
    const validationErrors = validateForm(formData);
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    try {
      if (editingGroup) {
        await CostMainGroupService.updateCostMainGroup(editingGroup.mainGroupId, formData);
        showNotification('success', 'Maliyet ana grubu güncellendi');
      } else {
        await CostMainGroupService.createCostMainGroup(formData);
        showNotification('success', 'Yeni maliyet ana grubu eklendi');
      }
      fetchCostMainGroups(); // Re-fetch data to update the list
      resetForm();
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', `Bir hata oluştu: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (group: CostMainGroupResponseDto) => {
    setEditingGroup(group);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (mainGroupId: string) => {
    if (window.confirm('Bu maliyet ana grubunu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await CostMainGroupService.deleteCostMainGroup(mainGroupId);
        showNotification('success', 'Maliyet ana grubu silindi');
        fetchCostMainGroups(); // Re-fetch data to update the list
      } catch (error) {
        console.error('Error deleting cost main group:', error);
        showNotification('error', `Silme işlemi sırasında hata oluştu: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const exportData = () => {
    const csvContent = [
      ['Ana Grup Kodu', 'Ana Grup Adı', 'Durum', 'Şirket Adı', 'Şube Adı', 'Oluşturan', 'Oluşturma Tarihi'],
      ...filteredGroups.map(g => [
        g.mainGroupCode,
        g.mainGroupName,
        g.isActive ? 'Aktif' : 'Pasif',
        g.companyName,
        g.branchName,
        g.createdUserCode,
        formatDate(g.creationDate)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `maliyet_ana_grup_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <NotificationComponent notification={notification} onClose={() => setNotification(null)} />
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Maliyet Ana Grupları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Maliyet ana gruplarını yönetin ve düzenleyin</p>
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
                Yeni Ana Grup
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Calculator className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{costMainGroups.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {costMainGroups.filter(g => g.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {costMainGroups.filter(g => !g.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-blue-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şirket</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(costMainGroups.map(g => g.companyId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-purple-100 rounded mr-3">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şube</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(costMainGroups.map(g => g.branchId)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Building2 className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Şirketler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(costMainGroups.map(g => g.companyId)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Grup ara..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={filters.branchId}
              onChange={(e) => setFilters(prev => ({ ...prev, branchId: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şubeler</option>
              {/* TODO: Fetch branches dynamically */}
              {Array.from(new Set(costMainGroups.map(g => g.branchId))).map(id => (
                <option key={id} value={id}>Şube {id}</option>
              ))}
            </select>
            <select
              value={filters.companyId}
              onChange={(e) => setFilters(prev => ({ ...prev, companyId: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şirketler</option>
              {/* TODO: Fetch companies dynamically */}
              {Array.from(new Set(costMainGroups.map(g => g.companyId))).map(id => (
                <option key={id} value={id}>Şirket {id}</option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredGroups.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="bg-white rounded-lg border p-12 text-center shadow-sm">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Veriler yükleniyor...</p>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="bg-white rounded-lg border p-12 text-center shadow-sm">
            <div className="text-gray-400 mb-4">
              <Building2 className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Maliyet ana grubu bulunamadı</h3>
            <p className="text-gray-600 mb-6">
              {Object.values(filters).some(f => f)
                ? 'Arama kriterlerinizi değiştirmeyi deneyin.'
                : 'İlk maliyet ana grubunu oluşturun.'
              }
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Yeni Ana Grup Ekle
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <>
            {/* Cards View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {currentItems.map((group) => (
                <div key={group.mainGroupId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <div className="p-1 bg-slate-100 rounded border border-slate-200 mr-2">
                        <Building2 className="w-3 h-3" />
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(group.isActive)}`}>
                        {group.mainGroupCode}
                      </span>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(group)}
                        disabled={isLoading}
                        className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(group.mainGroupId)}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-xs text-gray-500 font-mono mb-1">{group.mainGroupCode}</p>
                    <h3 className="font-medium text-gray-900 text-sm leading-tight">{group.mainGroupName}</h3>
                  </div>

                  <div className="space-y-1 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Durum:</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                        group.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                      }`}>
                        {group.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Building2 className="w-3 h-3 mr-1" />
                      <span>Şube: {group.branchName} ({group.branchId})</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Hash className="w-3 h-3 mr-1" />
                      <span>Şirket: {group.companyName} ({group.companyId})</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <User className="w-3 h-3 mr-1" />
                      <span>Oluşturan: {group.createdUserCode}</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 border-t pt-2">
                    <p>{formatDate(group.creationDate)}</p>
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
                        Grup Bilgisi
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Alt Menü
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Organizasyon
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Oluşturan & Tarih
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((group) => (
                      <tr key={group.mainGroupId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-1 bg-slate-100 rounded mr-3">
                              <Building2 className="w-3 h-3" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {group.mainGroupCode}
                              </div>
                              <div className="text-xs text-gray-500">
                                {group.mainGroupName}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            {group.branchName}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                            group.isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                          }`}>
                            {group.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-3 h-3 mr-1 text-gray-400" />
                              Şube: {group.branchName} ({group.branchId})
                            </div>
                            <div className="flex items-center">
                              <Hash className="w-3 h-3 mr-1 text-gray-400" />
                              Şirket: {group.companyName} ({group.companyId})
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-900">
                            <div className="flex items-center mb-1">
                              <User className="w-3 h-3 mr-1 text-gray-400" />
                              {group.createdUserCode}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                              {formatDate(group.creationDate)}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(group)}
                              disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                            >
                            <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDelete(group.mainGroupId)}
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
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, filteredGroups.length)}</span> arası,
                toplam <span className="font-medium">{filteredGroups.length}</span> kayıt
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
        <CostMainGroupModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingGroup}
          loading={isLoading}
          errors={formErrors}
        />
      </div>
    </div>
  );
};

export default CostGroupManagement;