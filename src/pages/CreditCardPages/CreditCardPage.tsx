import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, CreditCard,
  Download, AlertCircle, CheckCircle
} from 'lucide-react';
import CreditCardModal from '../../modals/creditcard/CreditCardModal';
import { CreditCardResponseDto, CreditCardRequestDto } from '../../types/creditCard';
import { BankResponseDto } from '../../types/bank';
import { CreditCardService } from '../../services/creditCardService';
import { BankService } from '../../services/bankService';
import { useAuth } from '../../context/AuthContext';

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
  const [selectedBankId, setSelectedBankId] = useState('');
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
      
      const matchesBank = !selectedBankId || card.bankId === selectedBankId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && card.isActive) ||
        (selectedStatus === 'INACTIVE' && !card.isActive);

      return matchesSearch && matchesBank && matchesStatus;
    });
    setFilteredCards(filtered);
  }, [searchTerm, selectedBankId, selectedStatus, creditCards]);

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
              <h1 className="text-lg font-semibold text-gray-900">Kredi Kartı Yönetimi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Kredi kartlarınızı görüntüleyin ve yönetin</p>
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
                onClick={() => {
                  setEditingCard(null);
                  setIsModalOpen(true);
                }}
                disabled={isLoading}
                className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Yeni Kart Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Kart</p>
              <p className="text-lg font-semibold text-gray-900">{creditCards.length}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Aktif Kart</p>
              <p className="text-lg font-semibold text-green-600">
                {creditCards.filter(card => card.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Pasif Kart</p>
              <p className="text-lg font-semibold text-red-600">
                {creditCards.filter(card => !card.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Banka Sayısı</p>
              <p className="text-lg font-semibold text-gray-900">{banks.length}</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-1">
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
            </div>

            <select
              value={selectedBankId}
              onChange={(e) => setSelectedBankId(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">Tüm Bankalar</option>
              {banks.map(bank => (
                <option key={bank.bankId} value={bank.bankId}>{bank.bankName}</option>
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

            <div className="text-xs text-gray-600 flex items-center">
              <span className="font-medium">{filteredCards.length}</span>
              <span className="ml-1">kart bulundu</span>
            </div>
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="flex justify-center items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
              <span className="ml-3 text-gray-600">Yükleniyor...</span>
            </div>
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Kredi kartı bulunamadı</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Arama kriterlerinize uygun kart bulunamadı.' : 'Henüz kredi kartı eklenmemiş.'}
            </p>
            <button
              onClick={() => {
                setEditingCard(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Kartı Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                {filteredCards.map((card) => (
                  <div key={card.creditCardId} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="p-4 border-b border-gray-100">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                              <CreditCard className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-900">
                                {card.creditcardName}
                              </h3>
                              <p className="text-xs text-gray-500">**** **** **** {card.creditcardNumber.slice(-4)}</p>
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
                            onClick={() => handleDelete(card.creditCardId)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          card.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {card.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      {card.bankName && (
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Banka:</span>
                          <span className="font-medium text-gray-900">{card.bankName}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Son Kullanma:</span>
                        <span className="font-medium text-gray-900">{card.creditcardlastDate}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>CVV:</span>
                        <span className="font-medium text-gray-900">***</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Kart Sahibi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Kart Numarası
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Son Kullanma
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Banka
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Durum
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          İşlemler
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredCards.map((card) => (
                        <tr key={card.creditCardId} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center mr-3">
                                <CreditCard className="w-4 h-4 text-slate-600" />
                              </div>
                              <div className="text-sm font-medium text-gray-900">
                                {card.creditcardName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">**** **** **** {card.creditcardNumber.slice(-4)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{card.creditcardlastDate}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{card.bankName || '-'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${card.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {card.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex space-x-2 justify-end">
                              <button
                                onClick={() => handleEdit(card)}
                                className="text-gray-400 hover:text-blue-600"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(card.creditCardId)}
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