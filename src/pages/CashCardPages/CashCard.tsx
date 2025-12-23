import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, Download, AlertCircle, CheckCircle, Package, Filter, X
} from 'lucide-react';
import { CashResponseDto, CashRequestDto } from '../../types/cash';
import { CashTypeResponseDto } from '../../types/cashType';
import { CashService } from '../../services/cashService';
import { CashTypeService } from '../../services/cashTypeService';
import CashModal from '../../modals/cash/CashModal';
import { useAuth } from '../../context';


interface FormErrors {
  [key: string]: string;
}

export default function CashCardManagement() {
  const { user } = useAuth();
  const [cashCards, setCashCards] = useState<CashResponseDto[]>([]);
  const [cashTypes, setCashTypes] = useState<CashTypeResponseDto[]>([]);
  const [filteredCards, setFilteredCards] = useState<CashResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CashResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const companyId = user?.companyId || ""; 
  const branchId = user?.branchId || "";

  const fetchCashCards = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await CashService.getAllCashCardsByCompanyAndBranch(companyId, branchId);
      setCashCards(data);
    } catch (error) {
      console.error('Error fetching cash cards:', error);
      showNotification('error', 'Kasa kartları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId]);

  const fetchCashTypes = useCallback(async () => {
    try {
      const data = await CashTypeService.getAllCashTypesByCompany(companyId);
      setCashTypes(data);
    } catch (error) {
      console.error('Error fetching cash types:', error);
      showNotification('error', 'Kasa tipleri yüklenirken bir hata oluştu.');
    }
  }, [companyId]);

  useEffect(() => {
    fetchCashCards();
    fetchCashTypes();
  }, [fetchCashCards, fetchCashTypes]);

  useEffect(() => {
    const filtered = cashCards.filter(card => {
      const matchesSearch = !searchTerm || 
        card.cashName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.cashCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus || 
        (selectedStatus === 'ACTIVE' && card.isActive) ||
        (selectedStatus === 'INACTIVE' && !card.isActive);
      
      return matchesSearch && matchesStatus;
    });
    setFilteredCards(filtered);
  }, [searchTerm, selectedStatus, cashCards]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const validateForm = (data: CashRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.cashCode) errors.cashCode = 'Kasa Kodu gereklidir.';
    if (!data.cashName) errors.cashName = 'Kasa Adı gereklidir.';
    if (!data.cashTypeId) errors.cashTypeId = 'Kasa Tipi gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: CashRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);
    
    try {
      // Add companyId and branchId from token to the request
      const dataToSubmit: CashRequestDto = {
        ...modalFormData,
        companyId: companyId,
        branchId: branchId,
      };

      if (editingCard) {
        const updatedCard = await CashService.updateCashCard(editingCard.cashId, dataToSubmit);
        setCashCards(prev => prev.map(c => 
          c.cashId === updatedCard.cashId ? updatedCard : c
        ));
        showNotification('success', 'Kasa kartı güncellendi');
      } else {
        const newCard = await CashService.createCashCard(dataToSubmit);
        setCashCards(prev => [newCard, ...prev]);
        showNotification('success', 'Yeni kasa kartı eklendi');
      }
      
      resetForm();
      fetchCashCards();
    } catch (error) {
      console.error('API call error:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (card: CashResponseDto) => {
    setEditingCard(card);
    // setFormData yerine CashModal kendi state'ini yönetecek, initialData üzerinden beslenecek.
    setIsModalOpen(true);
    setFormErrors({}); // Hataları temizle
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu kasa kartını silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await CashService.deleteCashCard(id);
        setCashCards(prev => prev.filter(c => c.cashId !== id));
        showNotification('success', 'Kasa kartı silindi');
      } catch (error) {
        console.error('API call error:', error);
        showNotification('error', 'Bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    // formData state'i CashModal içinde yönetileceği için burada setFormData'ya gerek yok.
    setEditingCard(null);
    setIsModalOpen(false);
    setFormErrors({}); // Hataları temizle
  };

  const exportData = () => {
    const csv = [
      ['Kasa Kodu', 'Kasa Adı', 'Tip', 'Şirket Kodu', 'Şube Kodu', 'Durum'],
      ...filteredCards.map(c => [
        c.cashCode, c.cashName, cashTypes.find(t => t.cashTypeId === c.cashTypeId)?.typeName || 'Bilinmiyor', 
        c.companyId, c.branchId, c.isActive ? 'Aktif' : 'Pasif'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kasa_kartlari.csv';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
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
              <button onClick={() => setNotification(null)} className="ml-2 text-gray-500 hover:text-gray-700">
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Kasa Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Şirket kasa kartlarını yönetin</p>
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
                className="inline-flex items-center px-3 py-1.5 border-0 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Kasa
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white p-3 rounded border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center flex-shrink-0">
                <Package className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">{cashCards.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-3 rounded border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Aktif</p>
                <p className="text-lg font-semibold text-green-600">
                  {cashCards.filter(c => c.isActive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-3 rounded border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Pasif</p>
                <p className="text-lg font-semibold text-red-600">
                  {cashCards.filter(c => !c.isActive).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Kasa ara..."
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

        {/* Content Area */}
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {filteredCards.map((card) => (
              <div key={card.cashId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-slate-100 text-slate-700 border-slate-200">
                    {card.cashTypeName}
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(card)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(card.cashId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 mb-2">
                  <div className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">Kasa Kodu:</span> #{card.cashCode}
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm">{card.cashName}</h3>
                  <div className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">Şirket:</span> {card.companyName}
                  </div>
                  <div className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">Şube:</span> {card.branchName}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-2">
                  <span className="text-xs text-gray-500">
                    {new Date(card.creationDate).toLocaleDateString('tr-TR')}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                    card.isActive 
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                      : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {card.isActive ? 'Aktif' : 'Pasif'}
                  </span>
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
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kasa Kodu</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kasa Adı</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tip</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Şirket</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Şube</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCards.map((card) => (
                    <tr key={card.cashId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">#{card.cashCode}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm text-gray-900">{card.cashName}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {card.cashTypeName}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm text-gray-700">{card.companyName}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm text-gray-700">{card.branchName}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${
                          card.isActive 
                            ? 'bg-green-50 text-green-700 border-green-200' 
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {card.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(card)}
                            className="text-gray-400 hover:text-slate-600"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(card.cashId)}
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

        {/* Empty State */}
        {filteredCards.length === 0 && (
          <div className="bg-white rounded border p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-medium text-gray-900 mb-2">Kasa bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm ? 'Arama kriterlerinize uygun kasa bulunamadı.' : 'Henüz kasa kartı eklenmemiş.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center px-4 py-2 border-0 rounded text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Kasayı Ekle
              </button>
            )}
          </div>
        )}

        {/* Modal */}
        <CashModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingCard}
          loading={isLoading}
          errors={formErrors}
          cashTypes={cashTypes}
        />
      </div>
    </div>
  );
}