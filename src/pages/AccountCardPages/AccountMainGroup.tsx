import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Filter, Edit, Trash2, Users,
  Building2, Hash, Download, AlertCircle, CheckCircle,
} from 'lucide-react';
import AccountMainGroupNewModal from '../../modals/account/AccountMainGroupNewModal';
import { AccountMainGroupResponseDto, AccountMainGroupRequestDto } from '../../types/accountMainGroup';
import { AccountMainGroupService } from '../../services/accountMainGroupService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const AccountMainGroup: React.FC = () => {
  const { user } = useAuth();
  const [accountGroups, setAccountGroups] = useState<AccountMainGroupResponseDto[]>([]);
  const [filteredAccountGroups, setFilteredAccountGroups] = useState<AccountMainGroupResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // 'ACTIVE' or 'INACTIVE'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccountGroup, setEditingAccountGroup] = useState<AccountMainGroupResponseDto | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || '';

  const fetchAccountMainGroups = useCallback(async () => {
    if (!companyId) return;
    setIsLoading(true);
    try {
      const data = await AccountMainGroupService.getAllAccountMainGroupsByCompany(companyId);
      setAccountGroups(data);
    } catch (error) {
      console.error('Error fetching account main groups:', error);
      showNotification('error', 'Cari ana grupları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchAccountMainGroups();
  }, [fetchAccountMainGroups]);

  useEffect(() => {
    const filtered = accountGroups.filter(group => {
      const matchesSearch = !searchTerm ||
        group.mainGroupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        group.mainGroupCode.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCompany = !selectedCompanyId || group.companyId === selectedCompanyId;
      const matchesBranch = !selectedBranchId || group.branchId === selectedBranchId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && group.isActive) ||
        (selectedStatus === 'INACTIVE' && !group.isActive);

      return matchesSearch && matchesCompany && matchesBranch && matchesStatus;
    });
    setFilteredAccountGroups(filtered);
  }, [searchTerm, selectedCompanyId, selectedBranchId, selectedStatus, accountGroups]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const validateForm = (data: AccountMainGroupRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.mainGroupCode) errors.mainGroupCode = 'Grup Kodu gereklidir.';
    if (!data.mainGroupName) errors.mainGroupName = 'Grup Adı gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: AccountMainGroupRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      if (editingAccountGroup) {
        const updatedGroup = await AccountMainGroupService.updateAccountMainGroup(editingAccountGroup.mainGroupId, modalFormData);
        setAccountGroups(prev => prev.map(g =>
          g.mainGroupId === updatedGroup.mainGroupId ? updatedGroup : g
        ));
        showNotification('success', 'Cari ana grubu güncellendi');
      } else {
        const newGroup = await AccountMainGroupService.createAccountMainGroup(modalFormData);
        setAccountGroups(prev => [newGroup, ...prev]);
        showNotification('success', 'Yeni cari ana grubu eklendi');
      }

      resetForm();
      fetchAccountMainGroups();
    } catch (error) {
      console.error('API call error:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (group: AccountMainGroupResponseDto) => {
    setEditingAccountGroup(group);
    setIsModalOpen(true);
    setFormErrors({});
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu cari ana grubunu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await AccountMainGroupService.deleteAccountMainGroup(id);
        setAccountGroups(prev => prev.filter(g => g.mainGroupId !== id));
        showNotification('success', 'Cari ana grubu silindi');
      } catch (error) {
        console.error('API call error:', error);
        showNotification('error', 'Bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEditingAccountGroup(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  const exportData = () => {
    const csv = [
      ['Grup Kodu', 'Grup Adı', 'Durum', 'Şirket Adı', 'Şube Adı', 'Oluşturulma Tarihi'],
      ...filteredAccountGroups.map(g => [
        g.mainGroupCode,
        g.mainGroupName,
        g.isActive ? 'Aktif' : 'Pasif',
        g.companyName,
        g.branchName,
        new Date(g.creationDate).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cari_ana_grup_listesi.csv';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm ${notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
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
              <h1 className="text-lg font-semibold text-gray-900">Cari Ana Grupları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Cari hesap ana gruplarını yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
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
                Yeni Grup
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Users className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{accountGroups.length}</p>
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
                  {accountGroups.filter(g => g.isActive).length}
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
                  {accountGroups.filter(g => !g.isActive).length}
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
                <p className="text-xs text-gray-600">Farklı Şirketler</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(accountGroups.map(g => g.companyId)).size}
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
                placeholder="Grup kodu veya adı ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şirketler</option>
              {Array.from(new Set(accountGroups.map(g => g.companyId))).map(id => (
                <option key={id} value={id}>{accountGroups.find(g => g.companyId === id)?.companyName || id}</option>
              ))}
            </select>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Şubeler</option>
              {Array.from(new Set(accountGroups.map(g => g.branchId))).map(id => (
                <option key={id} value={id}>{accountGroups.find(g => g.branchId === id)?.branchName || id}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="bg-white rounded border p-3 mb-4">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>
              {filteredAccountGroups.length} cari ana grubu bulundu
              {searchTerm && ` (${searchTerm} için arama sonucu)`}
            </span>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="bg-white rounded border p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-sm text-gray-600">Cari grupları yükleniyor...</p>
          </div>
        ) : filteredAccountGroups.length === 0 ? (
          <div className="bg-white rounded border p-8 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Cari ana grubu bulunamadı</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || selectedCompanyId || selectedBranchId || selectedStatus
                ? 'Arama kriterlerinize uygun cari ana grubu bulunamadı.'
                : 'Henüz cari ana grubu eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Grubu Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                {filteredAccountGroups.map((group) => (
                  <div key={group.mainGroupId} className="bg-white rounded border hover:shadow-sm transition-shadow p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                        <div className="p-1.5 bg-gray-100 rounded-lg mr-2">
                          <Users className="w-4 h-4 text-gray-600" />
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(group.isActive)}`}>
                          {group.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEdit(group)}
                          disabled={isLoading}
                          className="text-gray-400 hover:text-slate-600 hover:bg-slate-50 rounded"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(group.mainGroupId)}
                          disabled={isLoading}
                          className="text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs text-gray-500 font-mono mb-1">#{group.mainGroupCode}</p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">{group.mainGroupName}</h3>
                    </div>

                    <div className="space-y-1.5 mb-3">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Building2 className="w-3 h-3 text-gray-400" />
                          <span>Şirket:</span>
                        </div>
                        <span>{group.companyName} ({group.companyId})</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Building2 className="w-3 h-3 text-gray-400" />
                          <span>Şube:</span>
                        </div>
                        <span>{group.branchName} ({group.branchId})</span>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          Oluşturulma: {new Date(group.creationDate).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
              <div className="bg-white rounded border overflow-hidden mb-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Grup Bilgisi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Organizasyon
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Durum
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Tarih
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          İşlemler
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAccountGroups.map((group) => (
                        <tr key={group.mainGroupId} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center mr-3">
                                <Users className="w-4 h-4 text-slate-600" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {group.mainGroupName}
                                </div>
                                <div className="text-xs text-gray-500">
                                  #{group.mainGroupCode}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="mb-1">
                                Şirket: {group.companyName} ({group.companyId})
                              </div>
                              <div className="text-xs text-gray-500">
                                Şube: {group.branchName} ({group.branchId})
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(group.isActive)}`}>
                              {group.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="text-xs text-gray-500">
                                Oluşturulma: {new Date(group.creationDate).toLocaleDateString('tr-TR')}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEdit(group)}
                                disabled={isLoading}
                                className="text-gray-400 hover:text-blue-600"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(group.mainGroupId)}
                                disabled={isLoading}
                                className="text-gray-400 hover:text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Modal */}
        <AccountMainGroupNewModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingAccountGroup}
          loading={isLoading}
          errors={formErrors}
        />
      </div>
    </div>
  );
};

export default AccountMainGroup;