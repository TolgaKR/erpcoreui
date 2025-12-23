import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit, Trash2, Package,
  Download, AlertCircle, CheckCircle,
  X, Save, FileText
} from 'lucide-react';
import { getAllStockTypes, createStockType, updateStockType, deleteStockType } from '../../services/stockTypeService';
import { StockTypeRequestDto, StockTypeResponseDto } from '../../types/stockType';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const StockType: React.FC = () => {
  const [stockTypes, setStockTypes] = useState<StockTypeResponseDto[]>([]);
  const [filteredStockTypes, setFilteredStockTypes] = useState<StockTypeResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStockType, setEditingStockType] = useState<StockTypeResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const { user } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  
  const initialFormData: StockTypeRequestDto = {
    stockTypeCode: '',
    stockTypeName: '',
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || ''
  };
  const [formData, setFormData] = useState<StockTypeRequestDto>(initialFormData);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((formData.stockTypeCode || '').trim())) errors.stockTypeCode = 'Stok tipi kodu gereklidir';
    if (!((formData.stockTypeName || '').trim())) errors.stockTypeName = 'Stok tipi adı gereklidir';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const getStatusColor = useCallback((isActive: boolean): string => {
    return isActive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      if (editingStockType) {
        const result = await updateStockType(editingStockType.stockTypeId, formData, user?.companyId, user?.id);
        if (result.ok) {
          setStockTypes(prev => prev.map(s => s.stockTypeId === editingStockType.stockTypeId ? result.data : s));
          showNotification('success', 'Stok tipi güncellendi');
        } else {
          const errorMessage = (result as { message?: string }).message || 'Güncelleme başarısız';
          showNotification('error', errorMessage);
        }
      } else {
        const result = await createStockType(formData, user?.companyId, user?.id);
        if (result.ok) {
          setStockTypes(prev => [result.data, ...prev]);
          showNotification('success', 'Yeni stok tipi eklendi');
        } else {
          const errorMessage = (result as { message?: string }).message || 'Oluşturma başarısız';
          showNotification('error', errorMessage);
        }
      }
      
      resetForm();
    } catch (error: unknown) {
      console.error('API isteği sırasında hata oluştu:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Bir hata oluştu';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (stockType: StockTypeResponseDto) => {
    setEditingStockType(stockType);
    setFormData({
      stockTypeCode: stockType.stockTypeCode,
      stockTypeName: stockType.stockTypeName,
      isActive: stockType.isActive,
      companyId: user?.companyId || '',
      branchId: user?.branchId || ''
    });
    
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const stockTypeExists = stockTypes.find(s => s.stockTypeId === id);
    if (!stockTypeExists) {
      showNotification('error', 'Bu stok tipi zaten silinmiş veya bulunamıyor');
      setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
      return;
    }

    if (window.confirm(`"${stockTypeExists.stockTypeName}" stok tipini silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteStockType(id, user?.companyId, user?.id);
        if (result.ok) {
          setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
          showNotification('success', `"${stockTypeExists.stockTypeName}" stok tipi silindi`);
        } else {
          const errorMessage = (result as { status?: number; message?: string }).message || 'Silme işlemi başarısız';
          if ((result as { status?: number }).status === 404) {
            showNotification('error', 'Bu stok tipi zaten silinmiş');
            setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
          } else {
            showNotification('error', errorMessage);
          }
        }
      } catch (error: unknown) {
        console.error('Delete API hatası:', error);
        const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || (error as Error)?.message || 'Silme işlemi sırasında hata oluştu';
        
        if (errorMessage.includes('404') || errorMessage.includes('bulunamadı')) {
          showNotification('error', 'Bu stok tipi zaten silinmiş');
          setStockTypes(prev => prev.filter(s => s.stockTypeId !== id));
        } else {
          showNotification('error', errorMessage);
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = useCallback(() => {
    setFormData({
      stockTypeCode: '',
      stockTypeName: '',
      isActive: true,
      companyId: user?.companyId || '',
      branchId: user?.branchId || ''
    });
    setFormErrors({});
    setEditingStockType(null);
    setIsModalOpen(false);
  }, [user]);

  const exportData = () => {
    const csvContent = [
      ['Stok Tipi Kodu', 'Stok Tipi Adı', 'Durum', 'Oluşturma Tarihi'],
      ...filteredStockTypes.map(s => [
        s.stockTypeCode,
        s.stockTypeName,
        s.isActive ? 'Evet' : 'Hayır',
        s.creationDate ? new Date(s.creationDate).toLocaleDateString('tr-TR') : ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_tipleri_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleAddNew = () => {
    setEditingStockType(null);
    setIsModalOpen(true);
  };

  const fetchStockTypes = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getAllStockTypes(user?.companyId);
      
      if (result.ok) {
        setStockTypes(result.data);
      } else {
        const errorMessage = (result as { message?: string }).message || 'Stok tipleri yüklenemedi';
        showNotification('error', errorMessage);
      }
    } catch (error: unknown) {
      console.error('💥 Stok tipleri fetch hatası:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Stok tipleri yüklenirken beklenmeyen hata oluştu';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [showNotification, user?.companyId]);

  useEffect(() => {
    fetchStockTypes();
  }, [fetchStockTypes]);

  useEffect(() => {
    const filtered = stockTypes.filter(stockType => {
      return (
        (stockType.stockTypeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
         stockType.stockTypeCode.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedStatus === '' || 
         (selectedStatus === 'ACTIVE' && stockType.isActive) ||
         (selectedStatus === 'INACTIVE' && !stockType.isActive))
      );
    });
    setFilteredStockTypes(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, stockTypes]);

  const totalPages = Math.ceil(filteredStockTypes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredStockTypes.slice(startIndex, endIndex);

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
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Stok Tipleri</h1>
              <p className="text-sm text-gray-600 mt-0.5">Stok tiplerini yönetin</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex border rounded">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-l-md ${
                    viewMode === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Kart
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-r-md ${
                    viewMode === 'table' ? 'bg-slate-600 text-white' : 'text-gray-700 bg-white hover:bg-gray-50'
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
                onClick={handleAddNew}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Stok Tipi
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam</p>
            <p className="text-xl font-semibold text-gray-900">{stockTypes.length}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Aktif</p>
            <p className="text-xl font-semibold text-gray-900">
              {stockTypes.filter(s => s.isActive).length}
            </p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Pasif</p>
            <p className="text-xl font-semibold text-gray-900">
              {stockTypes.filter(s => !s.isActive).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Stok tipi ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : filteredStockTypes.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Hiç Stok Tipi Bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : 'İlk stok tipinizi oluşturun.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Stok Tipini Oluştur
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((stockType) => (
              <div key={stockType.stockTypeId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border-slate-200">
                    Stok Tipi
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(stockType)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(stockType.stockTypeId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 mb-2">
                  <div className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">Kod:</span> {stockType.stockTypeCode}
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm">{stockType.stockTypeName}</h3>
                </div>

                <div className="flex items-center justify-between border-t pt-2">
                  <span className="text-xs text-gray-500">Durum:</span>
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded border ${getStatusColor(stockType.isActive)}`}>
                    {stockType.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  {stockType.creationDate ? new Date(stockType.creationDate).toLocaleDateString('tr-TR') : ''}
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stok Tipi Bilgisi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Oluşturulma Tarihi
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.map((stockType) => (
                    <tr key={stockType.stockTypeId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {stockType.stockTypeCode}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 font-mono">
                          {stockType.stockTypeName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(stockType.isActive)}`}>
                          {stockType.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {stockType.creationDate ? new Date(stockType.creationDate).toLocaleDateString('tr-TR') : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(stockType)}
                            disabled={isLoading}
                            className="text-slate-600 hover:text-slate-800 disabled:opacity-50 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(stockType.stockTypeId)}
                            disabled={isLoading}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 p-1"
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded border px-4 py-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex space-x-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Önceki
                </button>
                <span className="px-2 py-1 text-sm text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                    {editingStockType ? 'Stok Tipi Düzenle' : 'Yeni Stok Tipi'}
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
                  {/* Stock Type Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
   <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
   <Package className="w-4 h-4 mr-2" />
   Temel Bilgiler
   </h4>
   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
   {/* Stok Tipi Kodu */}
   <div>
   <label className="block text-sm font-medium text-gray-700 mb-2">
   Stok Tipi Kodu <span className="text-red-500">*</span>
   </label>
   <input
   type="text"
   value={formData.stockTypeCode || ''}
   onChange={(e) => setFormData({...formData, stockTypeCode: e.target.value})}
   placeholder="STK001"
   className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockTypeCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
   />
   {formErrors.stockTypeCode && (
   <div className="flex items-center mt-1 text-xs text-red-600">
   <AlertCircle className="w-3 h-3 mr-1" />
   {formErrors.stockTypeCode}
   </div>
   )}
   </div>

   {/* Stok Tipi Adı */}
   <div>
   <label className="block text-sm font-medium text-gray-700 mb-2">
   Stok Tipi Adı <span className="text-red-500">*</span>
   </label>
   <input
   type="text"
   value={formData.stockTypeName || ''}
   onChange={(e) => setFormData({...formData, stockTypeName: e.target.value})}
   placeholder="Ürün, Malzeme, Hizmet, vb."
   className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.stockTypeName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
   />
   {formErrors.stockTypeName && (
   <div className="flex items-center mt-1 text-xs text-red-600">
   <AlertCircle className="w-3 h-3 mr-1" />
   {formErrors.stockTypeName}
   </div>
   )}
   </div>
   </div>
   </div>

   {/* Durum */}
   <div className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-950 p-4 rounded-lg border border-gray-300 dark:border-gray-700">
   <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center">
   Durum Bilgileri
   </h4>
   <div className="grid grid-cols-1 gap-4">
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
                    {editingStockType ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockType;
