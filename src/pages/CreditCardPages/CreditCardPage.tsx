import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, CreditCard,
  Download, AlertCircle, CheckCircle, Package, Filter, X
} from 'lucide-react';
import CreditCardModal from '../../modals/creditcard/CreditCardModal';
import { CreditCardResponseDto, CreditCardRequestDto } from '../../types/creditCard';
import { BankResponseDto } from '../../types/bank';
import { CreditCardService } from '../../services/creditCardService';
import { BankService } from '../../services/bankService';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const CreditCardPage: React.FC = () => {
  const { user, loading } = useAuth();
  
  const [creditCards, setCreditCards] = useState<CreditCardResponseDto[]>([]);
  const [banks, setBanks] = useState<BankResponseDto[]>([]);
  const [filteredCards, setFilteredCards] = useState<CreditCardResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCardResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchCreditCards = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await CreditCardService.getAllCreditCardsByCompanyAndBranch(companyId, branchId);
      setCreditCards(data);
    } catch (error) {
      console.error('Error fetching credit cards:', error);
      showNotification('error', 'Kredi kartları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId, showNotification]);

  const fetchBanks = useCallback(async () => {
    try {
      const data = await BankService.getAllBanksByCompanyAndBranch(companyId, branchId);
      setBanks(data);
    } catch (error) {
      console.error('Error fetching banks:', error);
      showNotification('error', 'Bankalar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  useEffect(() => {
    fetchCreditCards();
    fetchBanks();
  }, [fetchCreditCards, fetchBanks]);

  useEffect(() => {
    const filtered = creditCards.filter(card => {
      const matchesSearch = !searchTerm ||
        card.creditcardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.creditcardNumber.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && card.isActive) ||
        (selectedStatus === 'INACTIVE' && !card.isActive);

      return matchesSearch && matchesStatus;
    });
    setFilteredCards(filtered);
  }, [searchTerm, selectedStatus, creditCards]);

  const validateForm = (data: CreditCardRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.creditcardName) errors.creditcardName = 'Kart Adı gereklidir.';
    if (!data.creditcardNumber) errors.creditcardNumber = 'Kart Numarası gereklidir.';
    if (!data.creditcardlastDate) errors.creditcardlastDate = 'Son Kullanma Tarihi gereklidir.';
    if (!data.creditcardlastaccountDate) errors.creditcardlastaccountDate = 'Son Hesap Tarihi gereklidir.';
    if (!data.bankId) errors.bankId = 'Banka seçimi gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: CreditCardRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);

    try {
      if (editingCard) {
        await CreditCardService.updateCreditCard(editingCard.creditCardId, modalFormData);
        setCreditCards(prev => prev.map(c =>
          c.creditCardId === editingCard.creditCardId ? { ...editingCard, ...modalFormData } : c
        ));
        showNotification('success', 'Kredi kartı başarıyla güncellendi!');
      } else {
        const newCard = await CreditCardService.createCreditCard(modalFormData);
        setCreditCards(prev => [newCard, ...prev]);
        showNotification('success', 'Kredi kartı başarıyla eklendi!');
      }
      resetForm();
      fetchCreditCards();
    } catch (error) {
      console.error('Error submitting credit card:', error);
      showNotification('error', 'Kredi kartı kaydedilirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (card: CreditCardResponseDto) => {
    setEditingCard(card);
    setIsModalOpen(true);
    setFormErrors({});
  };

  const handleDelete = async (cardId: string) => {
    if (!window.confirm('Bu kredi kartını silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      await CreditCardService.deleteCreditCard(cardId);
      setCreditCards(prev => prev.filter(c => c.creditCardId !== cardId));
      showNotification('success', 'Kredi kartı başarıyla silindi!');
    } catch (error) {
      console.error('Error deleting credit card:', error);
      showNotification('error', 'Kredi kartı silinirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingCard(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  const exportData = () => {
    const csv = [
      ['Kart Sahibi', 'Kart Numarası', 'Son Kullanma', 'Banka', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredCards.map(card => [
        card.creditcardName,
        card.creditcardNumber,
        card.creditcardlastDate,
        card.bankName || '-',
        card.isActive ? 'Aktif' : 'Pasif',
        card.creationDate ? new Date(card.creationDate).toLocaleDateString('tr-TR') : '-'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kredi_kartlari.csv';
    a.click();
  };

  // Loading kontrolü
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
          <span className="ml-3 text-gray-600">Yükleniyor...</span>
        </div>
      </div>
    );
  }

  // User kontrolü
  if (!user || !companyId || !branchId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Yetkilendirme Hatası</h3>
          <p className="text-gray-600">
            Kullanıcı bilgileri alınamadı. Lütfen tekrar giriş yapın.
          </p>
        </div>
      </div>
    );
  }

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
              <h1 className="text-lg font-semibold text-gray-900">Kredi Kartı Yönetimi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Kredi kartlarınızı görüntüleyin ve yönetin</p>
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
                onClick={() => {
                  setEditingCard(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border-0 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Kart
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
                <p className="text-lg font-semibold text-gray-900">{creditCards.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-3 rounded border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Aktif</p>
                <p className="text-lg font-semibold text-green-600">
                  {creditCards.filter(card => card.isActive).length}
                </p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white p-3 rounded border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Pasif</p>
                <p className="text-lg font-semibold text-red-600">
                  {creditCards.filter(card => !card.isActive).length}
                </p>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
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
                placeholder="Kart sahibi, numara ile ara..."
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
        {isLoading ? (
          <div className="bg-white rounded border p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Veriler yükleniyor...</p>
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-medium text-gray-900 mb-2">Kredi kartı bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchTerm ? 'Arama kriterlerinize uygun kart bulunamadı.' : 'Henüz kredi kartı eklenmemiş.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => {
                  setEditingCard(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center px-4 py-2 border-0 rounded text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Kartı Ekle
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
                {filteredCards.map((card) => (
                  <div key={card.creditCardId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                    <div className="flex justify-between items-start mb-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-slate-100 text-slate-700 border-slate-200">
                        Kredi Kartı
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
                          onClick={() => handleDelete(card.creditCardId)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 mb-2">
                      <div className="text-xs text-gray-500">
                        <span className="font-medium text-gray-700">Kart No:</span> **** **** **** {card.creditcardNumber.slice(-4)}
                      </div>
                      <h3 className="font-medium text-gray-900 text-sm">{card.creditcardName}</h3>
                      <div className="text-xs text-gray-500">
                        <span className="font-medium text-gray-700">Banka:</span> {card.bankName || '-'}
                      </div>
                      <div className="text-xs text-gray-500">
                        <span className="font-medium text-gray-700">Son Kullanma:</span> {card.creditcardlastDate}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-2">
                      <span className="text-xs text-gray-500">
                        CVV: ***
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
              <div className="bg-white rounded border overflow-hidden mb-4">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Kart Sahibi
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Kart Numarası
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Son Kullanma
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Banka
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
                      {filteredCards.map((card) => (
                        <tr key={card.creditCardId} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="p-1 bg-slate-100 rounded mr-3">
                                <CreditCard className="w-3 h-3 text-slate-600" />
                              </div>
                              <div className="text-sm font-medium text-gray-900">
                                {card.creditcardName}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">**** **** **** {card.creditcardNumber.slice(-4)}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{card.creditcardlastDate}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{card.bankName || '-'}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                              card.isActive 
                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                                : 'bg-red-100 text-red-700 border-red-200'
                            }`}>
                              {card.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right">
                            <div className="flex space-x-2 justify-end">
                              <button
                                onClick={() => handleEdit(card)}
                                className="text-slate-600 hover:text-slate-800"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDelete(card.creditCardId)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-3 h-3" />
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
        <CreditCardModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingCard}
          loading={isLoading}
          errors={formErrors}
          banks={banks}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default CreditCardPage;