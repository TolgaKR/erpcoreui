import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, Download,
  AlertCircle, CheckCircle, Building2, Hash
} from 'lucide-react';
import BankModal from '../../modals/bank/BankModal';
import { BankResponseDto, BankRequestDto } from '../../types/bank';
import { BankCityResponseDto } from '../../types/bankCity';
import { BankService } from '../../services/bankService';
import { BankCityService } from '../../services/bankCityService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

export default function BankCardManagement() {
  const { user } = useAuth();
  const [banks, setBanks] = useState<BankResponseDto[]>([]);
  const [bankCities, setBankCities] = useState<BankCityResponseDto[]>([]);
  const [filteredBanks, setFilteredBanks] = useState<BankResponseDto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const companyId = user?.companyId || "";
  const branchId = user?.branchId || "";

  const fetchBanks = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await BankService.getAllBanksByCompanyAndBranch(companyId, branchId);
      setBanks(data);
    } catch (error) {
      console.error('Error fetching banks:', error);
      showNotification('error', 'Banka kartları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId]);

  const fetchBankCities = useCallback(async () => {
    try {
      const data = await BankCityService.getAllBankCitiesByCompanyAndBranch(companyId, branchId);
      console.log('Fetched cities:', data);
      // Sadece aktif şehirleri göster
      const activeCities = data.filter(city => city.isActive);
      console.log('Active cities:', activeCities);
      setBankCities(activeCities);
    } catch (error) {
      console.error('Error fetching bank cities:', error);
      showNotification('error', 'Şehirler yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId]);

  useEffect(() => {
    fetchBanks();
    fetchBankCities();
  }, [fetchBanks, fetchBankCities]);

  useEffect(() => {
    const filtered = banks.filter(bank => {
      const matchesSearch = !searchTerm ||
        bank.bankName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bank.bankCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bank.bankbranchName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (bank.bankCityName && bank.bankCityName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCity = !selectedCityId || bank.bankCityId === selectedCityId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && bank.isActive) ||
        (selectedStatus === 'INACTIVE' && !bank.isActive);

      return matchesSearch && matchesCity && matchesStatus;
    });
    setFilteredBanks(filtered);
  }, [searchTerm, selectedCityId, selectedStatus, banks]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const validateForm = (formData: BankRequestDto): boolean => {
    const errors: FormErrors = {};

    if (!formData.bankCode.trim()) errors.bankCode = 'Banka kodu gereklidir';
    if (!formData.bankName.trim()) errors.bankName = 'Banka adı gereklidir';
    if (!formData.bankbranchCode.trim()) errors.bankbranchCode = 'Şube kodu gereklidir';
    if (!formData.bankbranchName.trim()) errors.bankbranchName = 'Şube adı gereklidir';
    if (!formData.bankcityCode.trim()) errors.bankcityCode = 'Şehir kodu gereklidir';
    // companyId ve branchId zaten token'dan geleceği için burada kontrol etmeye gerek yok, ancak RequestDto'da zorunlu olduğu için yine de var.

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (formData: BankRequestDto) => {
    if (!validateForm(formData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);

    try {
      // Add companyId and branchId from token to the request
      const dataToSubmit: BankRequestDto = {
        ...formData,
        companyId: companyId,
        branchId: branchId,
      };

      if (editingBank) {
        const updatedBank = await BankService.updateBank(editingBank.bankId, dataToSubmit);
        setBanks(prev => prev.map(b =>
          b.bankId === updatedBank.bankId ? updatedBank : b
        ));
        showNotification('success', 'Banka başarıyla güncellendi');
      } else {
        const newBank = await BankService.createBank(dataToSubmit);
        setBanks(prev => [newBank, ...prev]);
        showNotification('success', 'Yeni banka başarıyla eklendi');
      }

      resetForm();
      fetchBanks();
    } catch (error) {
      console.error('API call error:', error);
      showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (bank: BankResponseDto) => {
    setEditingBank(bank);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu bankayı silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await BankService.deleteBank(id);
        setBanks(prev => prev.filter(b => b.bankId !== id));
        showNotification('success', 'Banka silindi');
      } catch (error) {
        console.error('API call error:', error);
        showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEditingBank(null);
    setFormErrors({});
    setIsModalOpen(false);
  };

  const exportData = () => {
    const csv = [
      ['Banka Kodu', 'Banka Adı', 'Şube Kodu', 'Şube Adı', 'Şehir Kodu', 'Şehir Adı', 'Durum'],
      ...filteredBanks.map(b => [
        b.bankCode, b.bankName, b.bankbranchCode, b.bankbranchName,
        b.bankcityCode, b.bankCityName || '', b.isActive ? 'Aktif' : 'Pasif'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'banka_kartlari.csv';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              )}
              <span className={`text-xs font-medium ${
                notification.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
              {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Banka Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Şirket banka kartlarını yönetin</p>
            </div>
            <div className="flex space-x-2">
              <div className="flex border border-gray-300 rounded-md">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'cards' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                  }`}
                >
                  Kart Görünümü
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    viewMode === 'table' ? 'bg-slate-200 text-slate-900' : 'text-gray-700 hover:bg-slate-100'
                  }`}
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
                Yeni Banka Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Banka</p>
              <p className="text-lg font-semibold text-gray-900">{banks.length}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Aktif Banka</p>
              <p className="text-lg font-semibold text-green-600">
                {banks.filter(b => b.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Pasif Banka</p>
              <p className="text-lg font-semibold text-red-600">
                {banks.filter(b => !b.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 md:col-span-2">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Farklı Şehirde Banka</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Set(banks.map(b => b.bankCityId)).size}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Banka ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">Tüm Şehirler</option>
              {bankCities.map(city => (
                <option key={city.cityId} value={city.cityId}>{city.cityName}</option>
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
              {filteredBanks.length} banka bulundu
              {searchTerm && ` (${searchTerm} için arama sonucu)`}
            </span>
          </div>
        </div>

        {/* Content Area */}
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            {filteredBanks.map((bank) => (
              <div key={bank.bankId} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                {/* Card Header */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-gray-600" />
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {bank.bankName}
                          </h3>
                          <p className="text-xs text-gray-500">#{bank.bankCode}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEdit(bank)}
                        className="p-1.5 text-gray-400 hover:text-slate-600 hover:bg-slate-50 rounded"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(bank.bankId)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span>Şube:</span>
                    </div>
                    <span>{bank.bankbranchName} ({bank.bankbranchCode})</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span>Şehir:</span>
                    </div>
                    <span>{bank.bankCityName || 'Bilinmiyor'} ({bank.bankcityCode})</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span>Şirket:</span>
                    </div>
                    <span>{bank.companyName} ({bank.companyId})</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span>Şube:</span>
                    </div>
                    <span>{bank.branchName} ({bank.branchId})</span>
                  </div>
                  {bank.subMenuName && (
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Hash className="w-3 h-3 text-gray-400" />
                        <span>Alt Menü:</span>
                      </div>
                      <span>{bank.subMenuName} ({bank.subMenuId})</span>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
                  <div className="flex justify-between items-center">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${bank.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {bank.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(bank.creationDate).toLocaleDateString('tr-TR')}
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
                        Banka Bilgisi
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Şube Bilgisi
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Konum
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Organizasyon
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
                    {filteredBanks.map((bank) => (
                      <tr key={bank.bankId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="p-2 bg-gray-100 rounded-lg mr-4">
                              <Building2 className="w-5 h-5 text-gray-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{bank.bankName}</div>
                              <div className="text-sm text-gray-500">#{bank.bankCode}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div>{bank.bankbranchName}</div>
                            <div className="text-xs text-gray-500">#{bank.bankbranchCode}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div>{bank.bankCityName || 'Bilinmiyor'}</div>
                            <div className="text-xs text-gray-500">#{bank.bankcityCode}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <div className="mb-1">
                              Şirket: {bank.companyName} ({bank.companyId})
                            </div>
                            <div className="mb-1 text-gray-500">
                              Şube: {bank.branchName} ({bank.branchId})
                            </div>
                            {bank.subMenuName && (
                              <div className="text-xs text-gray-500">
                                Alt Menü: {bank.subMenuName} ({bank.subMenuId})
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${bank.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {bank.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(bank)}
                              className="text-gray-400 hover:text-blue-600"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(bank.bankId)}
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
        {filteredBanks.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Banka bulunamadı</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Arama kriterlerinize uygun banka bulunamadı.' : 'Henüz banka kartı eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Bankayı Ekle
            </button>
          </div>
        )}

        {/* Modal */}
        <BankModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingBank}
          loading={isLoading}
          errors={formErrors}
          bankCities={bankCities}
        />
      </div>
    </div>
  );
}
