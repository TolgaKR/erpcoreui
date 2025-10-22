import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, Wallet, Building2,
  Hash, Download, AlertCircle, CheckCircle
} from 'lucide-react';
import { CashResponseDto, CashRequestDto } from '../../types/cash';
import { CashTypeResponseDto } from '../../types/cashType';
import { CashService } from '../../services/cashService';
import { CashTypeService } from '../../services/cashTypeService';
import CashModal from '../../modals/cash/CashModal';
import { useAuth } from '../../context/AuthContext';

const getCashTypeColor = (typeCode: string) => {
  const colors: Record<string, string> = {
    'MAIN_CASH_CODE': 'bg-blue-100 text-blue-700',
    'FOREIGN_CASH_CODE': 'bg-green-100 text-green-700',
    'PETTY_CASH_CODE': 'bg-purple-100 text-purple-700',
    'BRANCH_CASH_CODE': 'bg-orange-100 text-orange-700',
    'PROJECT_CASH_CODE': 'bg-pink-100 text-pink-700'
  };
  return colors[typeCode] || 'bg-gray-100 text-gray-700';
};

const getCashTypeIcon = (typeCode: string) => {
  type IconComponent = React.ComponentType<{ className?: string }>;
  const icons: Record<string, IconComponent> = {
    'MAIN_CASH_CODE': Wallet,
    'FOREIGN_CASH_CODE': Hash, // Calculator yerine Hash kullanıldı
    'PETTY_CASH_CODE': Hash,
    'BRANCH_CASH_CODE': Building2,
    'PROJECT_CASH_CODE': Hash
  };
  const Icon = icons[typeCode] || Hash;
  return <Icon className="w-4 h-4" />;
};

interface FormErrors {
  [key: string]: string;
}

export default function CashCardManagement() {
  const { user } = useAuth();
  const [cashCards, setCashCards] = useState<CashResponseDto[]>([]);
  const [cashTypes, setCashTypes] = useState<CashTypeResponseDto[]>([]);
  const [filteredCards, setFilteredCards] = useState<CashResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypeId, setSelectedTypeId] = useState('');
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
      
      const matchesType = !selectedTypeId || card.cashTypeId === selectedTypeId;
      const matchesStatus = !selectedStatus || 
        (selectedStatus === 'ACTIVE' && card.isActive) ||
        (selectedStatus === 'INACTIVE' && !card.isActive);
      
      return matchesSearch && matchesType && matchesStatus;
    });
    setFilteredCards(filtered);
  }, [searchTerm, selectedTypeId, selectedStatus, cashCards]);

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
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              )}
              <span className={`text-xs font-medium ${notification.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Kasa Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Şirket kasa kartlarını yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'}`}
                >
                  Kart Görünümü
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'table' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'}`}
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
                Yeni Kasa Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Kasa</p>
              <p className="text-lg font-semibold text-gray-900">{cashCards.length}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Aktif Kasa</p>
              <p className="text-lg font-semibold text-green-600">
                {cashCards.filter(c => c.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Pasif Kasa</p>
              <p className="text-lg font-semibold text-red-600">
                {cashCards.filter(c => !c.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 md:col-span-2">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Farklı Kasa Tipi</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Set(cashCards.map(c => c.cashTypeName)).size}
              </p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-1">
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
            </div>
            
            <select
              value={selectedTypeId}
              onChange={(e) => setSelectedTypeId(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">Tüm Tipler</option>
              {cashTypes.map(type => (
                <option key={type.cashTypeId} value={type.cashTypeId}>{type.typeName}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="bg-white rounded-lg shadow-sm p-3 mb-4">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>
              {filteredCards.length} kasa bulundu
              {searchTerm && ` (${searchTerm} için arama sonucu)`}
            </span>
          </div>
        </div>

        {/* Content Area */}
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            {filteredCards.map((card) => (
              <div key={card.cashId} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                {/* Card Header */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                          {getCashTypeIcon(card.cashTypeCode)}
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {card.cashName}
                          </h3>
                          <p className="text-xs text-gray-500">#{card.cashCode}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(card)}
                        className="p-1.5 text-gray-400 hover:text-slate-600 hover:bg-slate-50 rounded"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(card.cashId)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Status Badge */}
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCashTypeColor(card.cashTypeCode)}`}>
                      {card.cashTypeName}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span>Şirket:</span>
                    </div>
                    <span>{card.companyName} ({card.companyId})</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span>Şube:</span>
                    </div>
                    <span>{card.branchName} ({card.branchId})</span>
                  </div>
                  {card.subMenuName && (
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <span>Alt Menü:</span>
                      </div>
                      <span>{card.subMenuName} ({card.subMenuId})</span>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
                  <div className="flex justify-between items-center">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${card.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {card.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(card.creationDate).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table View */}
        {viewMode === 'table' && (
          <>
            <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Kasa Bilgisi
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Tip
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Şirket/Şube/Alt Menü
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Durum
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredCards.map((card) => (
                      <tr key={card.cashId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-2 bg-gray-100 rounded-lg mr-4">
                              {getCashTypeIcon(card.cashTypeCode)}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{card.cashCode}</div>
                              <div className="text-sm text-gray-500">{card.cashName}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getCashTypeColor(card.cashTypeCode)}`}>
                            {card.cashTypeName}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center mb-1">
                              <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                              {card.companyName} ({card.companyId})
                            </div>
                            <div className="flex items-center mb-1">
                              <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                              <span className="text-gray-500">{card.branchName} ({card.branchId})</span>
                            </div>
                            {card.subMenuName && (
                              <div className="flex items-center">
                                <Hash className="w-4 h-4 mr-2 text-gray-400" />
                                <span className="text-gray-500">{card.subMenuName} ({card.subMenuId})</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${card.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {card.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(card)}
                              className="text-gray-400 hover:text-blue-600"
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
          </>
        )}

        {/* Empty State */}
        {filteredCards.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Kasa bulunamadı</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Arama kriterlerinize uygun kasa bulunamadı.' : 'Henüz kasa kartı eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Kasayı Ekle
            </button>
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