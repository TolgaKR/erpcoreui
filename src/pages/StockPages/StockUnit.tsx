import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2,
  Building2, Download, AlertCircle, CheckCircle, 
  X, Save, TrendingUp, RefreshCw, Ruler
} from 'lucide-react';
import { getAllUnits, createUnit, updateUnit, deleteUnit } from '../../services/unitService';
import { UnitRequestDto, UnitResponseDto } from '../../types/unit';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const StockUnit: React.FC = () => {
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [filteredUnits, setFilteredUnits] = useState<UnitResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<UnitResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');


  const { user } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const getStatusColor = useCallback((isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  }, []);

  const initialFormData: UnitRequestDto = {
    unitCode: '',
    unitName: '',
    unitUniversalName: '',
    isActive: true
  };
  const [formData, setFormData] = useState<UnitRequestDto>(initialFormData);

  const fetchUnits = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log('🔄 Birimler çekiliyor...');
      const result = await getAllUnits(user?.companyId);
      
      if (result.ok) {
        console.log('✅ Birimler başarıyla alındı:', result.data.length, 'adet');
        setUnits(result.data);
      } else {
        console.error('❌ Birimler alınamadı:', result);
        showNotification('error', result.message || 'Birimler yüklenemedi');
      }
    } catch (error) {
      console.error('💥 Birimler fetch hatası:', error);
      showNotification('error', 'Birimler yüklenirken beklenmeyen hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [showNotification, user?.companyId]);


  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  useEffect(() => {
    const filtered = units.filter(unit => {
      return (
        (unit.unitName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         unit.unitCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (unit.unitUniversalName && unit.unitUniversalName.toLowerCase().includes(searchTerm.toLowerCase()))) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && unit.isActive) ||
         (selectedStatus === 'INACTIVE' && !unit.isActive))
      );
    });
    setFilteredUnits(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, units]);

  const totalPages = Math.ceil(filteredUnits.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredUnits.slice(startIndex, endIndex);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((formData.unitCode || '').trim())) errors.unitCode = 'Birim kodu gereklidir';
    if (!((formData.unitName || '').trim())) errors.unitName = 'Birim adı gereklidir';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      if (editingUnit) {
        const result = await updateUnit(editingUnit.unitId, formData, user?.companyId, user?.id);
        if (result.ok) {
          setUnits(prev => prev.map(u => u.unitId === editingUnit.unitId ? result.data : u));
          showNotification('success', 'Birim güncellendi');
        } else {
          showNotification('error', result.message || 'Güncelleme başarısız');
        }
      } else {
        const result = await createUnit(formData, user?.companyId, user?.id);
        if (result.ok) {
          setUnits(prev => [result.data, ...prev]);
          showNotification('success', 'Yeni birim eklendi');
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

  const handleEdit = (unit: UnitResponseDto) => {
    setEditingUnit(unit);
    setFormData({
      unitCode: unit.unitCode,
      unitName: unit.unitName,
      unitUniversalName: unit.unitUniversalName || '',
      isActive: unit.isActive
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const unitExists = units.find(u => u.unitId === id);
    if (!unitExists) {
      showNotification('error', 'Bu birim zaten silinmiş veya bulunamıyor');
      setUnits(prev => prev.filter(u => u.unitId !== id));
      return;
    }

    if (window.confirm(`"${unitExists.unitName}" birimini silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteUnit(id, user?.companyId, user?.id);
        if (result.ok) {
          setUnits(prev => prev.filter(u => u.unitId !== id));
          showNotification('success', `"${unitExists.unitName}" birimi silindi`);
        } else {
          if (result.status === 404) {
            showNotification('error', 'Bu birim zaten silinmiş');
            setUnits(prev => prev.filter(u => u.unitId !== id));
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
      unitCode: '',
      unitName: '',
      unitUniversalName: '',
      isActive: true
    });
    setFormErrors({});
    setEditingUnit(null);
    setIsModalOpen(false);
  }, []);

  const exportData = () => {
    const csvContent = [
      ['Birim Kodu', 'Birim Adı', 'Evrensel Birim Adı', 'Şirket', 'Durum'],
      ...filteredUnits.map(u => [
        u.unitCode,
        u.unitName,
        u.unitUniversalName || '',
        u.companyName || '',
        u.isActive ? 'Aktif' : 'Pasif'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `birimler_${new Date().toISOString().split('T')[0]}.csv`;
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
              <h1 className="text-lg font-semibold text-gray-900">Birimler</h1>
              <p className="text-sm text-gray-600 mt-0.5">Birimleri yönetin</p>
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
                onClick={fetchUnits}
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
                Yeni Birim
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Ruler className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{units.length}</p>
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
                  {units.filter(u => u.isActive).length}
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
                  {units.filter(u => !u.isActive).length}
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
                  {new Set(units.map(u => u.companyName)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Birim ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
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
              {filteredUnits.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((unit) => (
              <div key={unit.unitId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className="p-1 bg-slate-100 rounded border">
                      <Ruler className="w-3 h-3 text-slate-600" />
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border">
                      {unit.unitName}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(unit)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(unit.unitId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-xs text-gray-500 font-mono mb-1">{unit.unitCode}</p>
                  <h3 className="font-medium text-gray-900 text-sm leading-tight">{unit.unitName}</h3>
                  {unit.unitUniversalName && (
                    <p className="text-xs text-gray-600 mt-1">{unit.unitUniversalName}</p>
                  )}
                </div>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center text-xs text-gray-600">
                    <Building2 className="w-3 h-3 mr-1" />
                    <span>{unit.companyName || ''}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Durum:</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(unit.isActive)}`}>
                      {unit.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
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
                      Birim Bilgisi
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Evrensel Ad
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Şirket
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((unit) => (
                    <tr key={unit.unitId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-1 bg-slate-100 rounded mr-3">
                            <Ruler className="w-3 h-3 text-slate-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {unit.unitCode}
                            </div>
                            <div className="text-xs text-gray-500">
                              {unit.unitName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {unit.unitUniversalName || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {unit.companyName || ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(unit.isActive)}`}>
                          {unit.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(unit)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(unit.unitId)}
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
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredUnits.length)}</span> arası, 
                toplam <span className="font-medium">{filteredUnits.length}</span> kayıt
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
                    {editingUnit ? 'Birim Düzenle' : 'Yeni Birim'}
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
                  {/* Unit Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Ruler className="w-4 h-4 mr-2" />
                      Temel Bilgiler
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Birim Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Birim Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.unitCode || ''}
                          onChange={(e) => setFormData({...formData, unitCode: e.target.value})}
                          placeholder="ADET"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.unitCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.unitCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.unitCode}
                          </div>
                        )}
                      </div>

                      {/* Birim Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Birim Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.unitName || ''}
                          onChange={(e) => setFormData({...formData, unitName: e.target.value})}
                          placeholder="Adet, KG, Litre, vb."
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.unitName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.unitName && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.unitName}
                          </div>
                        )}
                      </div>

                      {/* Evrensel Birim Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Evrensel Birim Adı
                        </label>
                        <input
                          type="text"
                          value={formData.unitUniversalName || ''}
                          onChange={(e) => setFormData({...formData, unitUniversalName: e.target.value})}
                          placeholder="Piece, Kilogram, Liter, etc."
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-950 p-4 rounded-lg border border-gray-300 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                      <Building2 className="w-4 h-4 mr-2 text-gray-500" />
                      Durum Bilgisi
                    </h4>
                    <div className="grid grid-cols-1 gap-4">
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
                    {editingUnit ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredUnits.length === 0 && !isLoading && (
          <div className="bg-white rounded border p-8 text-center">
            <div className="text-gray-400 mb-3">
              <Ruler className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">Birim bulunamadı</h3>
            <p className="text-xs text-gray-600 mb-4">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : 'İlk biriminizi oluşturun.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              Yeni Birim
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockUnit;
