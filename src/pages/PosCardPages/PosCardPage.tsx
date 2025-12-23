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
import { useAuth } from '../../context';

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
  const [selectedStatus, setSelectedStatus] = useState('');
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
    if (!companyId || !branchId) return;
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
    if (!companyId || !branchId) return;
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
        await fetchPosCards(); // Refresh list
        showNotification('success', 'POS kartı başarıyla güncellendi.');
      } else {
        await PosCardService.createPosCard(formData);
        await fetchPosCards(); // Refresh list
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
      ['POS Kodu', 'POS Adı', 'Banka', 'POS Günü', 'Komisyon (%)', 'Durum', 'Oluşturulma Tarihi'],
      ...filteredCards.map(card => [
        card.posCode,
        card.posName,
        card.bankName || '-',
        card.posDay?.toString() || '0',
        card.posCommission?.toString() || '0',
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
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">POS Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">POS kartlarını yönetin</p>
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
                Yeni POS Kartı
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {/* Toplam POS */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <CreditCard className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam POS</p>
                <p className="text-lg font-semibold text-gray-900">{posCards.length}</p>
              </div>
            </div>
          </div>

          {/* Aktif POS */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif POS</p>
                <p className="text-lg font-semibold text-gray-900">
                  {posCards.filter(c => c.isActive).length}
                </p>
              </div>
            </div>
          </div>

          {/* Pasif POS */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif POS</p>
                <p className="text-lg font-semibold text-gray-900">
                  {posCards.filter(c => !c.isActive).length}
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
                placeholder="POS kodu veya adı ile ara..."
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
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mb-4"></div>
            <span className="text-sm text-gray-600">POS kartları yükleniyor...</span>
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">POS kartı bulunamadı</h3>
            <p className="text-sm text-gray-600">
              Henüz POS kartı eklenmemiş veya arama kriterlerinize uygun kart bulunamadı.
            </p>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {filteredCards.map((card) => (
              <div key={card.posId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className="p-1 bg-slate-100 rounded border border-slate-200">
                      <CreditCard className="w-3 h-3 text-slate-600" />
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium border border-slate-200 text-slate-700">
                      {card.posCode}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(card)}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(card.posId)}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-xs text-gray-500 font-mono mb-1">{card.posCode}</p>
                  <h3 className="font-medium text-gray-900 text-sm leading-tight">
                    {card.posName}
                  </h3>
                </div>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Banka:</span>
                    <span className="text-xs text-gray-900 font-medium truncate ml-2">
                      {card.bankName || '-'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Durum:</span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                        card.isActive
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : 'bg-red-100 text-red-700 border-red-200'
                      }`}
                    >
                      {card.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 border-t pt-2">
                  <p>{card.creationDate ? new Date(card.creationDate).toLocaleDateString('tr-TR') : '-'}</p>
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
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POS Bilgileri
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Banka
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Komisyon
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Oluşturulma
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCards.map((card) => (
                    <tr key={card.posId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-2 bg-purple-100 rounded-lg mr-3">
                            <CreditCard className="w-4 h-4 text-purple-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {card.posName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {card.posCode}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{card.bankName || '-'}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {card.posCommission ? `%${card.posCommission}` : '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          card.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {card.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {card.creationDate ? new Date(card.creationDate).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(card)}
                            className="text-slate-600 hover:text-slate-900 transition-colors"
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(card.posId)}
                            className="text-red-600 hover:text-red-900 transition-colors"
                            title="Sil"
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
    </div>
  );
};

export default PosCardPage;
