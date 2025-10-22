import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, CreditCard,
  Download, AlertCircle, CheckCircle
} from 'lucide-react';
import PosCardModal from '../../modals/poscard/PosCardModal';
import { PosResponseDto, PosRequestDto } from '../../types/pos';
import { BankResponseDto } from '../../types/bank';
import { PosCardService } from '../../services/posCardService';
import { BankService } from '../../services/bankService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const PosCardPage: React.FC = () => {
  const { user, loading } = useAuth();
  
  const [posCards, setPosCards] = useState<PosResponseDto[]>([]);
  const [banks, setBanks] = useState<BankResponseDto[]>([]);
  const [filteredCards, setFilteredCards] = useState<PosResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(''); // 'ACTIVE' or 'INACTIVE'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<PosResponseDto | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchPosCards = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await PosCardService.getAllPosCardsByCompanyAndBranch(companyId, branchId);
      setPosCards(data);
    } catch (error) {
      console.error('Error fetching POS cards:', error);
      showNotification('error', 'POS kartları yüklenirken bir hata oluştu.');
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
    if (user && !loading) {
      fetchPosCards();
      fetchBanks();
    }
  }, [fetchPosCards, fetchBanks, user, loading]);

  useEffect(() => {
    const filtered = posCards.filter(card => {
      const matchesSearch = !searchTerm ||
        card.posName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.posCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesBank = !selectedBankId || card.bankId === selectedBankId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && card.isActive) ||
        (selectedStatus === 'INACTIVE' && !card.isActive);
      
      return matchesSearch && matchesBank && matchesStatus;
    });
    setFilteredCards(filtered);
  }, [searchTerm, selectedBankId, selectedStatus, posCards]);

  const validateForm = (data: PosRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.posCode) errors.posCode = 'POS Kodu gereklidir.';
    if (!data.posName) errors.posName = 'POS Adı gereklidir.';
    if (!data.bankId) errors.bankId = 'Banka seçimi gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (formData: PosRequestDto) => {
    if (!validateForm(formData)) return;

    setIsLoading(true);
    try {
      if (editingCard) {
        await PosCardService.updatePosCard(editingCard.posId, formData);
        setPosCards(prev => prev.map(c => c.posId === editingCard.posId ? { ...c, ...formData } : c));
        showNotification('success', 'POS kartı başarıyla güncellendi.');
      } else {
        const newCard = await PosCardService.createPosCard(formData);
        setPosCards(prev => [...prev, newCard]);
        showNotification('success', 'POS kartı başarıyla oluşturuldu.');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving POS card:', error);
      showNotification('error', 'POS kartı kaydedilirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (card: PosResponseDto) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  const handleDelete = async (cardId: string) => {
    if (!window.confirm('Bu POS kartını silmek istediğinizden emin misiniz?')) return;

    setIsLoading(true);
    try {
      await PosCardService.deletePosCard(cardId);
      setPosCards(prev => prev.filter(c => c.posId !== cardId));
      showNotification('success', 'POS kartı başarıyla silindi.');
    } catch (error) {
      console.error('Error deleting POS card:', error);
      showNotification('error', 'POS kartı silinirken bir hata oluştu.');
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
      ['POS Kodu', 'POS Adı', 'Banka', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredCards.map(card => [
        card.posCode,
        card.posName,
        card.bankName || '-',
        card.isActive ? 'Aktif' : 'Pasif',
        card.creationDate ? new Date(card.creationDate).toLocaleDateString('tr-TR') : '-'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `pos-cards-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Kullanıcı bilgileri yüklenemedi.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">POS Kartları</h1>
          <p className="text-gray-600 dark:text-gray-400">POS kartlarını yönetin</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yeni POS Kartı
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`p-4 rounded-lg flex items-center ${
          notification.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 mr-2" />
          ) : (
            <AlertCircle className="w-5 h-5 mr-2" />
          )}
          {notification.message}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="POS kodu veya adı ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          
          <select
            value={selectedBankId}
            onChange={(e) => setSelectedBankId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Tüm Bankalar</option>
            {banks.map(bank => (
              <option key={bank.bankId} value={bank.bankId}>
                {bank.bankName}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="">Tüm Durumlar</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Pasif</option>
          </select>

          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === 'cards' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              Kartlar
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === 'table' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              Tablo
            </button>
            <button
              onClick={exportData}
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1" />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="text-center py-12">
          <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">POS kartı bulunamadı</h3>
          <p className="text-gray-600 dark:text-gray-400">Henüz POS kartı eklenmemiş veya arama kriterlerinize uygun kart bulunamadı.</p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map((card) => (
            <div key={card.posId} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {card.posName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {card.posCode}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleEdit(card)}
                    className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(card.posId)}
                    className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Banka:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {card.bankName || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Durum:</span>
                  <span className={`text-sm font-medium ${
                    card.isActive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {card.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Oluşturulma:</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {card.creationDate ? new Date(card.creationDate).toLocaleDateString('tr-TR') : '-'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    POS Bilgileri
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Banka
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Oluşturulma Tarihi
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCards.map((card) => (
                  <tr key={card.posId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg mr-3">
                          <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {card.posName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {card.posCode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{card.bankName || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        card.isActive 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {card.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {card.creationDate ? new Date(card.creationDate).toLocaleDateString('tr-TR') : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(card)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(card.posId)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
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

      {/* Modal */}
      <PosCardModal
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
  );
};

export default PosCardPage;