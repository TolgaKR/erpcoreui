import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2,
  Building2, Download, AlertCircle, CheckCircle, 
  X, Save, TrendingUp, RefreshCw, Percent
} from 'lucide-react';
import { getAllTaxes, createTax, updateTax, deleteTax } from '../../services/taxService';
// import { getAllCompanyCards } from '../../services/companyService'; // Kaldırıldı
// import { getAllBranches, getBranchesByCompanyId } from '../../services/branchService'; // Kaldırıldı
// import { getSubMenusByCompanyId } from '../../services/subMenuService'; // Kaldırıldı
import { TaxRequestDto, TaxResponseDto } from '../../types/tax';
// import { CompanyCardResponseDto } from '../../types/company'; // Kaldırıldı
// import { BranchResponseDto } from '../../types/branch'; // Kaldırıldı
// import { SubMenuResponseDto } from '../../types/subMenu'; // Kaldırıldı
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const TaxRateCard: React.FC = () => {
  const [taxes, setTaxes] = useState<TaxResponseDto[]>([]);
  const [filteredTaxes, setFilteredTaxes] = useState<TaxResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  // const [selectedCompany, setSelectedCompany] = useState(''); // Kaldırıldı
  // const [selectedBranch, setSelectedBranch] = useState(''); // Kaldırıldı
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTax, setEditingTax] = useState<TaxResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  // Dropdown data states (kaldırıldı)
  // const [companies, setCompanies] = useState<CompanyCardResponseDto[]>([]);
  // const [branches, setBranches] = useState<BranchResponseDto[]>([]);
  // const [filteredBranches, setFilteredBranches] = useState<BranchResponseDto[]>([]);
  // const [filteredSubMenus, setFilteredSubMenus] = useState<SubMenuResponseDto[]>([]);

  const { user } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const initialFormData: TaxRequestDto = {
    taxCode: '',
    taxName: '',
    taxRate: 0,
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || '',
    // subMenuId kaldırıldı
  };
  const [formData, setFormData] = useState<TaxRequestDto>(initialFormData);

  const fetchTaxes = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log('🔄 KDV oranları çekiliyor...', { companyId: user?.companyId });
      const result = await getAllTaxes(user?.companyId || '');
      
      if (result.ok) {
        console.log('✅ KDV oranları başarıyla alındı:', result.data.length, 'adet');
        // Backend filtreleme yapmıyorsa frontend'de filtrele
        // Kullanıcının şirketine ait kayıtları + sistem kayıtlarını (companyId null olanları) göster
        const filteredByCompany = result.data.filter(tax => 
          tax.companyId === user?.companyId || tax.companyId === null || tax.companyId === undefined
        );
        console.log('🔍 Filtrelenen KDV oranları:', filteredByCompany.length, 'adet', {
          companySpecific: filteredByCompany.filter(t => t.companyId === user?.companyId).length,
          systemWide: filteredByCompany.filter(t => !t.companyId).length
        });
        setTaxes(filteredByCompany);
      } else {
        console.error('❌ KDV oranları alınamadı:', result);
        showNotification('error', result.message || 'KDV oranları yüklenemedi');
      }
    } catch (error) {
      console.error('💥 KDV oranları fetch hatası:', error);
      showNotification('error', 'KDV oranları yüklenirken beklenmeyen hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId]); // companyId dependency olarak eklendi

  // fetchDropdownData ve fetchFilteredData kaldırıldı. Artık doğrudan user context'inden gelecek.

  useEffect(() => {
    fetchTaxes();
  }, [fetchTaxes]);

  useEffect(() => {
    const filtered = taxes.filter(tax => {
      return (
        (tax.taxName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         tax.taxCode.toLowerCase().includes(searchTerm.toLowerCase())) &&
        // (selectedCompany === '' || tax.companyName === selectedCompany) && // Kaldırıldı
        // (selectedBranch === '' || tax.branchName === selectedBranch) && // Kaldırıldı
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && tax.isActive) ||
         (selectedStatus === 'INACTIVE' && !tax.isActive))
      );
    });
    setFilteredTaxes(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, taxes]); // selectedCompany ve selectedBranch kaldırıldı

  const totalPages = Math.ceil(filteredTaxes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredTaxes.slice(startIndex, endIndex);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((formData.taxCode || '').trim())) errors.taxCode = 'KDV kodu gereklidir';
    if (!((formData.taxName || '').trim())) errors.taxName = 'KDV adı gereklidir';
    if (formData.taxRate < 0 || formData.taxRate > 100) errors.taxRate = 'KDV oranı 0-100 arasında olmalıdır';
    // companyId, branchId, subMenuId artık user context'inden geldiği için burada kontrol edilmiyor

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      const taxData: TaxRequestDto = {
        ...formData,
        companyId: user?.companyId || '',
        branchId: user?.branchId || '',
        // subMenuId kaldırıldı
      };

      if (editingTax) {
        const result = await updateTax(editingTax.taxId, taxData, user?.companyId, user?.id); // companyId ve userId eklendi
        if (result.ok) {
          setTaxes(prev => prev.map(t => t.taxId === editingTax.taxId ? result.data : t));
          showNotification('success', 'KDV oranı güncellendi');
        } else {
          showNotification('error', result.message || 'Güncelleme başarısız');
        }
      } else {
        const result = await createTax(taxData, user?.companyId, user?.id); // companyId ve userId eklendi
        if (result.ok) {
          setTaxes(prev => [result.data, ...prev]);
          showNotification('success', 'Yeni KDV oranı eklendi');
        } else {
          showNotification('error', result.message || 'Oluşturma başarısız');
        }
      }
      
      resetForm();
    } catch (error) {
      console.error('API isteği sırasında hata oluştu:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (tax: TaxResponseDto) => {
    setEditingTax(tax);
    setFormData({
      taxCode: tax.taxCode,
      taxName: tax.taxName,
      taxRate: tax.taxRate,
      isActive: tax.isActive,
      companyId: tax.companyId || user?.companyId || '', // Mevcut veriden veya user context'inden
      branchId: tax.branchId || user?.branchId || '',   // Mevcut veriden veya user context'inden
      // subMenuId: tax.subMenuId || user?.subMenuId || ''   // subMenuId kaldırıldı
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const taxExists = taxes.find(t => t.taxId === id);
    if (!taxExists) {
      showNotification('error', 'Bu KDV oranı zaten silinmiş veya bulunamıyor');
      setTaxes(prev => prev.filter(t => t.taxId !== id));
      return;
    }

    if (window.confirm(`"${taxExists.taxName}" KDV oranını silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteTax(id, user?.companyId, user?.id); // companyId ve userId eklendi
        if (result.ok) {
          setTaxes(prev => prev.filter(t => t.taxId !== id));
          showNotification('success', `"${taxExists.taxName}" KDV oranı silindi`);
        } else {
          if (result.status === 404) {
            showNotification('error', 'Bu KDV oranı zaten silinmiş');
            setTaxes(prev => prev.filter(t => t.taxId !== id));
          } else {
            showNotification('error', result.message || 'Silme işlemi başarısız');
          }
        }
      } catch (error) {
        console.error('Delete API hatası:', error);
        showNotification('error', 'Silme işlemi sırasında hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = useCallback(() => {
    setFormData({
      taxCode: '',
      taxName: '',
      taxRate: 0,
      isActive: true,
      companyId: user?.companyId || '',
      branchId: user?.branchId || '',
      // subMenuId: user?.subMenuId || '' // subMenuId kaldırıldı
    });
    setFormErrors({});
    setEditingTax(null);
    setIsModalOpen(false);
  }, [user]);

  const exportData = () => {
    const csvContent = [
      ['KDV Kodu', 'KDV Adı', 'KDV Oranı (%)', 'Şirket', 'Şube', 'Durum', 'Oluşturma Tarihi'],
      ...filteredTaxes.map(t => [
        t.taxCode,
        t.taxName,
        t.taxRate.toString(),
        t.companyName || 'Sistem',
        t.branchName || 'Genel',
        t.isActive ? 'Aktif' : 'Pasif',
        t.creationDate ? new Date(t.creationDate).toLocaleDateString('tr-TR') : ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `kdv_oranlari_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleAddNew = () => {
    setIsModalOpen(true);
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
              <h1 className="text-lg font-semibold text-gray-900">KDV Oranları</h1>
              <p className="text-sm text-gray-600 mt-0.5">KDV oranlarını yönetin</p>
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
                onClick={fetchTaxes}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                title="Listeyi yenile"
              >
                <RefreshCw className={`w-3 h-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </button>
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-3 h-3 mr-1" />
                CSV
              </button>
              <button
                onClick={handleAddNew}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni KDV Oranı
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Percent className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{taxes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif</p>
                <p className="text-lg font-semibold text-gray-900">
                  {taxes.filter(t => t.isActive).length}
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
                  {taxes.filter(t => !t.isActive).length}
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
                <p className="text-xs text-gray-600">Şirket</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Set(taxes.map(t => t.companyName)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3"> {/* selectedCompany ve selectedBranch kaldırıldığı için 3 sütun yapıldı */}
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="KDV oranı ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
            {/* selectedCompany filtresi kaldırıldı */}
            {/* selectedBranch filtresi kaldırıldı */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
            <div className="text-xs text-gray-600 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              {filteredTaxes.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((tax) => (
              <div key={tax.taxId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className="p-1 bg-slate-100 rounded border">
                      <Percent className="w-3 h-3 text-slate-600" />
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border">
                      {tax.taxName}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(tax)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(tax.taxId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-xs text-gray-500 font-mono mb-1">{tax.taxCode}</p>
                  <h3 className="font-medium text-gray-900 text-sm leading-tight">{tax.taxName}</h3>
                  <div className="mt-2">
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                      <Percent className="w-3 h-3 mr-1" />
                      %{tax.taxRate}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center text-xs text-gray-600">
                    <Building2 className="w-3 h-3 mr-1" />
                    <span>{tax.companyName}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span>Şube: {tax.branchName || 'Genel'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Durum:</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(tax.isActive)}`}>
                      {tax.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 border-t pt-2">
                  <p>{tax.creationDate ? new Date(tax.creationDate).toLocaleDateString('tr-TR') : ''}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded border overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KDV Bilgisi
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      KDV Oranı
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Şirket & Şube
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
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
                  {currentItems.map((tax) => (
                    <tr key={tax.taxId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-1 bg-slate-100 rounded mr-3">
                            <Percent className="w-3 h-3 text-slate-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {tax.taxCode}
                            </div>
                            <div className="text-xs text-gray-500">
                              {tax.taxName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                          <Percent className="w-3 h-3 mr-1" />
                          %{tax.taxRate}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="text-xs text-gray-500">{tax.companyName || 'Sistem'}</div>
                          <div className="text-xs text-gray-500">{tax.branchName || 'Genel'}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(tax.isActive)}`}>
                          {tax.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-xs text-gray-900">
                          {tax.creationDate ? new Date(tax.creationDate).toLocaleDateString('tr-TR') : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(tax)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(tax.taxId)}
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
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-700">
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredTaxes.length)}</span> arası, 
                toplam <span className="font-medium">{filteredTaxes.length}</span> kayıt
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
        {isModalOpen && (
          <div
            className="fixed inset-0 z-[100000] flex justify-end bg-black/50 backdrop-blur-sm"
            tabIndex={-1}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="relative w-full max-w-2xl h-full bg-white dark:bg-gray-900 shadow-2xl rounded-l-2xl flex flex-col transition-transform duration-300 ease-in-out animate-slide-in-right border"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {editingTax ? 'KDV Oranı Düzenle' : 'Yeni KDV Oranı'}
                  </h3>
                  <button
                    onClick={resetForm}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="px-6 py-6 max-h-[100vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Tax Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Percent className="w-4 h-4 mr-2" />
                      Temel Bilgiler
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* KDV Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          KDV Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.taxCode || ''}
                          onChange={(e) => setFormData({...formData, taxCode: e.target.value})}
                          placeholder="KDV001"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.taxCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.taxCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.taxCode}
                          </div>
                        )}
                      </div>

                      {/* KDV Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          KDV Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.taxName || ''}
                          onChange={(e) => setFormData({...formData, taxName: e.target.value})}
                          placeholder="KDV %18, KDV %8, vb."
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.taxName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.taxName && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.taxName}
                          </div>
                        )}
                      </div>

                      {/* KDV Oranı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          KDV Oranı (%) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={formData.taxRate || ''}
                            onChange={(e) => setFormData({...formData, taxRate: parseFloat(e.target.value) || 0})}
                            placeholder="18"
                            className={`w-full border rounded-lg px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.taxRate ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <Percent className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                        {formErrors.taxRate && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.taxRate}
                          </div>
                        )}
                      </div>

                      {/* Durum */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Durum <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.isActive.toString()}
                          onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                        >
                          <option value="true">Aktif</option>
                          <option value="false">Pasif</option>
                        </select>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isLoading}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-6 py-2 rounded-lg text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                  >
                    {isLoading && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    <Save className="w-4 h-4 mr-2" />
                    {editingTax ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredTaxes.length === 0 && !isLoading && (
          <div className="bg-white rounded border p-8 text-center">
            <div className="text-gray-400 mb-3">
              <Percent className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">KDV oranı bulunamadı</h3>
            <p className="text-xs text-gray-600 mb-4">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : 'İlk KDV oranınızı oluşturun.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              Yeni KDV Oranı
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaxRateCard;



