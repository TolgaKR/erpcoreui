import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Filter, Edit, Trash2,
  Building2, Download, AlertCircle, CheckCircle, 
  X, Save, TrendingUp, RefreshCw, Scan
} from 'lucide-react';
import { getAllBarcodeTypes, createBarcodeType, updateBarcodeType, deleteBarcodeType } from '../../services/barcodeTypeService';
import { getAllBarcodeCards, createBarcodeCard, updateBarcodeCard, deleteBarcodeCard } from '../../services/barcodeCardService';
import { getAllCompanyCards } from '../../services/companyService';
import { getAllBranches, getBranchesByCompanyId } from '../../services/branchService';
import { getSubMenusByCompanyId } from '../../services/subMenuService';
import { BarcodeTypeRequestDto, BarcodeTypeResponseDto } from '../../types/barcodetype';
import { BarcodeCardRequestDto, BarcodeCardResponseDto } from '../../types/barcode';
import { CompanyCardResponseDto } from '../../types/company';
import { BranchResponseDto } from '../../types/branch';
import { SubMenuResponseDto } from '../../types/subMenu';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const StockBarcodeType: React.FC = () => {
  const [barcodeTypes, setBarcodeTypes] = useState<BarcodeTypeResponseDto[]>([]);
  const [filteredBarcodeTypes, setFilteredBarcodeTypes] = useState<BarcodeTypeResponseDto[]>([]);
  const [barcodeCards, setBarcodeCards] = useState<BarcodeCardResponseDto[]>([]);
  const [filteredBarcodeCards, setFilteredBarcodeCards] = useState<BarcodeCardResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBarcodeType, setEditingBarcodeType] = useState<BarcodeTypeResponseDto | null>(null);
  const [editingBarcodeCard, setEditingBarcodeCard] = useState<BarcodeCardResponseDto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');
  const [activeTab, setActiveTab] = useState<'types' | 'cards'>('types');

  // Dropdown data states
  const [companies, setCompanies] = useState<CompanyCardResponseDto[]>([]);
  const [branches, setBranches] = useState<BranchResponseDto[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<BranchResponseDto[]>([]);
  const [filteredSubMenus, setFilteredSubMenus] = useState<SubMenuResponseDto[]>([]);

  const { user } = useAuth();
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const initialBarcodeTypeFormData: BarcodeTypeRequestDto = {
    barcodeTypeCode: '',
    barcodeTypeName: '',
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || ''
  };

  const initialBarcodeCardFormData: BarcodeCardRequestDto = {
    barcodeId: '',
    barcodeCode: '',
    barcodeMaster: false,
    barcodeOrder: 1,
    isActive: true,
    companyId: user?.companyId || '',
    branchId: user?.branchId || '',
    subMenuId: '',
    barcodeTypeId: '',
    unitId: '',
    stockCardId: ''
  };

  const [barcodeTypeFormData, setBarcodeTypeFormData] = useState<BarcodeTypeRequestDto>(initialBarcodeTypeFormData);
  const [barcodeCardFormData, setBarcodeCardFormData] = useState<BarcodeCardRequestDto>(initialBarcodeCardFormData);

  // user geç geldiyse formData içindeki company/branch'ı güncelle
  useEffect(() => {
    if (!user) return;
    setBarcodeTypeFormData(prev => ({
      ...prev,
      companyId: prev.companyId || user.companyId || '',
      branchId: prev.branchId || user.branchId || '',
    }));
    setBarcodeCardFormData(prev => ({
      ...prev,
      companyId: prev.companyId || user.companyId || '',
      branchId: prev.branchId || user.branchId || '',
    }));
  }, [user]);

  const fetchBarcodeTypes = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log('🔄 Barkod tipleri çekiliyor...');
      const result = await getAllBarcodeTypes(user?.companyId);
      
      if (result.ok) {
        console.log('✅ Barkod tipleri başarıyla alındı:', result.data.length, 'adet');
        setBarcodeTypes(result.data);
      } else {
        console.error('❌ Barkod tipleri alınamadı:', result);
        showNotification('error', result.message || 'Barkod tipleri yüklenemedi');
      }
    } catch (error) {
      console.error('💥 Barkod tipleri fetch hatası:', error);
      showNotification('error', 'Barkod tipleri yüklenirken beklenmeyen hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId]);

  const fetchBarcodeCards = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log('🔄 Barkod kartları çekiliyor...');
      const result = await getAllBarcodeCards(user?.companyId);
      
      if (result.ok) {
        console.log('✅ Barkod kartları başarıyla alındı:', result.data.length, 'adet');
        setBarcodeCards(result.data);
      } else {
        console.error('❌ Barkod kartları alınamadı:', result);
        showNotification('error', result.message || 'Barkod kartları yüklenemedi');
      }
    } catch (error) {
      console.error('💥 Barkod kartları fetch hatası:', error);
      showNotification('error', 'Barkod kartları yüklenirken beklenmeyen hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId]);

  const fetchDropdownData = useCallback(async () => {
    try {
      const [companiesData, branchesData] = await Promise.all([
        getAllCompanyCards(),
        getAllBranches(),
      ]);
      if (companiesData.ok) setCompanies(companiesData.data || []);
      if (branchesData.ok) setBranches(branchesData.data || []);
    } catch (error) {
      console.error('Dropdown verileri getirilirken hata oluştu:', error);
      showNotification('error', 'Dropdown verileri getirilirken hata oluştu.');
    }
  }, []);

  const fetchFilteredData = async (companyId: string) => {
    try {
      const [branchesData, subMenusData] = await Promise.all([
        getBranchesByCompanyId(companyId),
        getSubMenusByCompanyId(companyId),
      ]);
      if (branchesData.ok) setFilteredBranches(branchesData.data || []);
      if (subMenusData.ok) setFilteredSubMenus(subMenusData.data || []);
    } catch (error) {
      console.error('Filtrelenmiş veriler getirilirken hata oluştu:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'types') {
      fetchBarcodeTypes();
    } else {
      fetchBarcodeCards();
    }
    fetchDropdownData();
  }, [fetchBarcodeTypes, fetchBarcodeCards, activeTab, fetchDropdownData]);

  useEffect(() => {
    if (activeTab === 'types') {
      const filtered = barcodeTypes.filter(barcodeType => {
        return (
          (barcodeType.barcodeTypeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           barcodeType.barcodeTypeCode.toLowerCase().includes(searchTerm.toLowerCase())) &&
          (selectedCompany === '' || barcodeType.companyName === selectedCompany) &&
          (selectedBranch === '' || barcodeType.branchName === selectedBranch) &&
          (selectedStatus === '' || 
           (selectedStatus === 'ACTIVE' && barcodeType.isActive) ||
           (selectedStatus === 'INACTIVE' && !barcodeType.isActive))
        );
      });
      setFilteredBarcodeTypes(filtered);
    } else {
      const filtered = barcodeCards.filter(barcodeCard => {
        return (
          (barcodeCard.barcodeValue.toLowerCase().includes(searchTerm.toLowerCase()) ||
           barcodeCard.stockCardName.toLowerCase().includes(searchTerm.toLowerCase())) &&
          (selectedCompany === '' || barcodeCard.companyName === selectedCompany) &&
          (selectedBranch === '' || barcodeCard.branchName === selectedBranch) &&
          (selectedStatus === '' || 
           (selectedStatus === 'ACTIVE' && barcodeCard.isActive) ||
           (selectedStatus === 'INACTIVE' && !barcodeCard.isActive))
        );
      });
      setFilteredBarcodeCards(filtered);
    }
    setCurrentPage(1);
  }, [searchTerm, selectedCompany, selectedBranch, selectedStatus, barcodeTypes, barcodeCards, activeTab]);

  const currentData = activeTab === 'types' ? filteredBarcodeTypes : filteredBarcodeCards;
  const totalPages = Math.ceil(currentData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = currentData.slice(startIndex, endIndex);

  const validateBarcodeTypeForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((barcodeTypeFormData.barcodeTypeCode || '').trim())) errors.barcodeTypeCode = 'Barkod tipi kodu gereklidir';
    if (!((barcodeTypeFormData.barcodeTypeName || '').trim())) errors.barcodeTypeName = 'Barkod tipi adı gereklidir';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateBarcodeCardForm = (): boolean => {
    const errors: FormErrors = {};

    if (!((barcodeCardFormData.barcodeCode || '').trim())) errors.barcodeCode = 'Barkod kodu gereklidir';
    if (!barcodeCardFormData.subMenuId || !barcodeCardFormData.subMenuId.trim()) errors.subMenuId = 'Alt menü seçimi gereklidir';
    if (!barcodeCardFormData.barcodeTypeId || !barcodeCardFormData.barcodeTypeId.trim()) errors.barcodeTypeId = 'Barkod tipi seçimi gereklidir';
    if (!barcodeCardFormData.stockCardId || !barcodeCardFormData.stockCardId.trim()) errors.stockCardId = 'Stok kartı seçimi gereklidir';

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
    
    if (activeTab === 'types') {
      if (!validateBarcodeTypeForm()) {
        showNotification('error', 'Lütfen form hatalarını düzeltin');
        return;
      }

      setIsLoading(true);
      
      try {
        if (editingBarcodeType) {
          const result = await updateBarcodeType(editingBarcodeType.barcodeTypeId, barcodeTypeFormData, user?.companyId, user?.id);
          if (result.ok) {
            setBarcodeTypes(prev => prev.map(b => b.barcodeTypeId === editingBarcodeType.barcodeTypeId ? result.data : b));
            showNotification('success', 'Barkod tipi güncellendi');
          } else {
            showNotification('error', result.message || 'Güncelleme başarısız');
          }
        } else {
          const result = await createBarcodeType(barcodeTypeFormData, user?.companyId, user?.id);
          if (result.ok) {
            setBarcodeTypes(prev => [result.data, ...prev]);
            showNotification('success', 'Yeni barkod tipi eklendi');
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
    } else {
      if (!validateBarcodeCardForm()) {
        showNotification('error', 'Lütfen form hatalarını düzeltin');
        return;
      }

      setIsLoading(true);
      
      try {
        if (editingBarcodeCard) {
          const result = await updateBarcodeCard(editingBarcodeCard.barcodeId, barcodeCardFormData, user?.companyId, user?.id);
          if (result.ok) {
            setBarcodeCards(prev => prev.map(b => b.barcodeId === editingBarcodeCard.barcodeId ? result.data : b));
            showNotification('success', 'Barkod kartı güncellendi');
          } else {
            showNotification('error', result.message || 'Güncelleme başarısız');
          }
        } else {
          const result = await createBarcodeCard(barcodeCardFormData, user?.companyId, user?.id);
          if (result.ok) {
            setBarcodeCards(prev => [result.data, ...prev]);
            showNotification('success', 'Yeni barkod kartı eklendi');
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
    }
  };

  const handleEditBarcodeType = (barcodeType: BarcodeTypeResponseDto) => {
    setEditingBarcodeType(barcodeType);
    setBarcodeTypeFormData({
      barcodeTypeCode: barcodeType.barcodeTypeCode,
      barcodeTypeName: barcodeType.barcodeTypeName,
      isActive: barcodeType.isActive,
      companyId: barcodeType.companyId || '',
      branchId: barcodeType.branchId || ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEditBarcodeCard = (barcodeCard: BarcodeCardResponseDto) => {
    setEditingBarcodeCard(barcodeCard);
    setBarcodeCardFormData({
      barcodeId: barcodeCard.barcodeId,
      barcodeCode: barcodeCard.barcodeValue,
      barcodeMaster: barcodeCard.barcodeMaster,
      barcodeOrder: barcodeCard.barcodeOrder,
      isActive: barcodeCard.isActive,
      companyId: barcodeCard.companyId || '',
      branchId: barcodeCard.branchId || '',
      subMenuId: barcodeCard.subMenuId || '',
      barcodeTypeId: barcodeCard.barcodeTypeId || '',
      unitId: barcodeCard.unitId || '',
      stockCardId: barcodeCard.stockCardId || ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteBarcodeType = async (id: string) => {
    const barcodeTypeExists = barcodeTypes.find(b => b.barcodeTypeId === id);
    if (!barcodeTypeExists) {
      showNotification('error', 'Bu barkod tipi zaten silinmiş veya bulunamıyor');
      setBarcodeTypes(prev => prev.filter(b => b.barcodeTypeId !== id));
      return;
    }

    if (window.confirm(`"${barcodeTypeExists.barcodeTypeName}" barkod tipini silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteBarcodeType(id);
        if (result.ok) {
          setBarcodeTypes(prev => prev.filter(b => b.barcodeTypeId !== id));
          showNotification('success', `"${barcodeTypeExists.barcodeTypeName}" barkod tipi silindi`);
        } else {
          if (result.status === 404) {
            showNotification('error', 'Bu barkod tipi zaten silinmiş');
            setBarcodeTypes(prev => prev.filter(b => b.barcodeTypeId !== id));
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

  const handleDeleteBarcodeCard = async (id: string) => {
    const barcodeCardExists = barcodeCards.find(b => b.barcodeId === id);
    if (!barcodeCardExists) {
      showNotification('error', 'Bu barkod kartı zaten silinmiş veya bulunamıyor');
      setBarcodeCards(prev => prev.filter(b => b.barcodeId !== id));
      return;
    }

    if (window.confirm(`"${barcodeCardExists.barcodeValue}" barkod kartını silmek istediğinizden emin misiniz?`)) {
      setIsLoading(true);
      try {
        const result = await deleteBarcodeCard(id);
        if (result.ok) {
          setBarcodeCards(prev => prev.filter(b => b.barcodeId !== id));
          showNotification('success', `"${barcodeCardExists.barcodeValue}" barkod kartı silindi`);
        } else {
          if (result.status === 404) {
            showNotification('error', 'Bu barkod kartı zaten silinmiş');
            setBarcodeCards(prev => prev.filter(b => b.barcodeId !== id));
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
    setBarcodeTypeFormData({
      barcodeTypeCode: '',
      barcodeTypeName: '',
      isActive: true,
      companyId: user?.companyId || '',
      branchId: user?.branchId || ''
    });
    setBarcodeCardFormData({
      barcodeId: '',
      barcodeCode: '',
      barcodeMaster: false,
      barcodeOrder: 1,
      isActive: true,
      companyId: user?.companyId || '',
      branchId: user?.branchId || '',
      subMenuId: '',
      barcodeTypeId: '',
      unitId: '',
      stockCardId: ''
    });
    setFormErrors({});
    setEditingBarcodeType(null);
    setEditingBarcodeCard(null);
    setIsModalOpen(false);
  }, [user]);

  const exportData = () => {
    let csvContent: string[][];
    let filename: string;

    if (activeTab === 'types') {
      csvContent = [
        ['Barkod Tipi Kodu', 'Barkod Tipi Adı', 'Şirket', 'Şube', 'Alt Menü', 'Durum', 'Oluşturma Tarihi'],
        ...filteredBarcodeTypes.map(b => [
          b.barcodeTypeCode,
          b.barcodeTypeName,
          b.companyName,
          b.branchName,
          b.subMenuName,
          b.isActive ? 'Aktif' : 'Pasif',
          b.createdDate ? new Date(b.createdDate).toLocaleDateString('tr-TR') : ''
        ])
      ];
      filename = `barkod_tipleri_${new Date().toISOString().split('T')[0]}.csv`;
    } else {
      csvContent = [
        ['Barkod Kodu', 'Stok Kartı', 'Barkod Tipi', 'Şirket', 'Şube', 'Durum', 'Oluşturma Tarihi'],
        ...filteredBarcodeCards.map(b => [
          b.barcodeValue,
          b.stockCardName,
          b.barcodeTypeName,
          b.companyName,
          b.branchName,
          b.isActive ? 'Aktif' : 'Pasif',
          b.creationDate ? new Date(b.creationDate).toLocaleDateString('tr-TR') : ''
        ])
      ];
      filename = `barkod_kartlari_${new Date().toISOString().split('T')[0]}.csv`;
    }

    const csvString = csvContent.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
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
              <h1 className="text-lg font-semibold text-gray-900">Barkod Yönetimi</h1>
              <p className="text-sm text-gray-600 mt-0.5">Barkod tipleri ve kartlarını yönetin</p>
            </div>
            <div className="flex space-x-2">
              {/* Tab System */}
              <div className="flex border rounded">
                <button
                  onClick={() => setActiveTab('types')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    activeTab === 'types' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Barkod Tipleri
                </button>
                <button
                  onClick={() => setActiveTab('cards')}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    activeTab === 'cards' ? 'bg-slate-600 text-white' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Barkod Kartları
                </button>
              </div>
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
                onClick={activeTab === 'types' ? fetchBarcodeTypes : fetchBarcodeCards}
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
                {activeTab === 'types' ? 'Yeni Barkod Tipi' : 'Yeni Barkod Kartı'}
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <Scan className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam</p>
                <p className="text-lg font-semibold text-gray-900">
                  {activeTab === 'types' ? barcodeTypes.length : barcodeCards.length}
                </p>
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
                  {activeTab === 'types' 
                    ? barcodeTypes.filter(b => b.isActive).length 
                    : barcodeCards.filter(b => b.isActive).length}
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
                  {activeTab === 'types' 
                    ? barcodeTypes.filter(b => !b.isActive).length 
                    : barcodeCards.filter(b => !b.isActive).length}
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
                  {activeTab === 'types' 
                    ? new Set(barcodeTypes.map(b => b.companyName)).size
                    : new Set(barcodeCards.map(b => b.companyName)).size}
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
                placeholder={activeTab === 'types' ? 'Barkod tipi ara...' : 'Barkod kartı ara...'}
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
              {currentData.length} kayıt
            </div>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
            {currentItems.map((item) => (
              <div key={activeTab === 'types' ? (item as BarcodeTypeResponseDto).barcodeTypeId : (item as BarcodeCardResponseDto).barcodeId} className="bg-white rounded border hover:shadow-sm transition-shadow p-3">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className="p-1 bg-slate-100 rounded border">
                      <Scan className="w-3 h-3 text-slate-600" />
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border">
                      {activeTab === 'types' 
                        ? (item as BarcodeTypeResponseDto).barcodeTypeName 
                        : (item as BarcodeCardResponseDto).barcodeValue}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => activeTab === 'types' 
                        ? handleEditBarcodeType(item as BarcodeTypeResponseDto)
                        : handleEditBarcodeCard(item as BarcodeCardResponseDto)}
                      disabled={isLoading}
                      className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => activeTab === 'types' 
                        ? handleDeleteBarcodeType((item as BarcodeTypeResponseDto).barcodeTypeId)
                        : handleDeleteBarcodeCard((item as BarcodeCardResponseDto).barcodeId)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="mb-3">
                  {activeTab === 'types' ? (
                    <>
                      <p className="text-xs text-gray-500 font-mono mb-1">{(item as BarcodeTypeResponseDto).barcodeTypeCode}</p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">{(item as BarcodeTypeResponseDto).barcodeTypeName}</h3>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-gray-500 font-mono mb-1">{(item as BarcodeCardResponseDto).barcodeValue}</p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">{(item as BarcodeCardResponseDto).stockCardName}</h3>
                    </>
                  )}
                </div>

                <div className="space-y-1 mb-3">
                  <div className="flex items-center text-xs text-gray-600">
                    <Building2 className="w-3 h-3 mr-1" />
                    <span>{activeTab === 'types' 
                      ? (item as BarcodeTypeResponseDto).companyName 
                      : (item as BarcodeCardResponseDto).companyName}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span>Şube: {activeTab === 'types' 
                      ? (item as BarcodeTypeResponseDto).branchName 
                      : (item as BarcodeCardResponseDto).branchName}</span>
                  </div>
                  {activeTab === 'types' ? (
                    <div className="flex items-center text-xs text-gray-600">
                      <span>Menü: {(item as BarcodeTypeResponseDto).subMenuName}</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-xs text-gray-600">
                      <span>Tip: {(item as BarcodeCardResponseDto).barcodeTypeName}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Durum:</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(item.isActive)}`}>
                      {item.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 border-t pt-2">
                  <p>{activeTab === 'types' 
                    ? ((item as BarcodeTypeResponseDto).createdDate ? new Date((item as BarcodeTypeResponseDto).createdDate).toLocaleDateString('tr-TR') : '')
                    : ((item as BarcodeCardResponseDto).creationDate ? new Date((item as BarcodeCardResponseDto).creationDate).toLocaleDateString('tr-TR') : '')}</p>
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
                      {activeTab === 'types' ? 'Barkod Tipi Bilgisi' : 'Barkod Kartı Bilgisi'}
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Şirket & Şube
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {activeTab === 'types' ? 'Alt Menü' : 'Stok Kartı'}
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
                  {currentItems.map((item) => (
                    <tr key={activeTab === 'types' ? (item as BarcodeTypeResponseDto).barcodeTypeId : (item as BarcodeCardResponseDto).barcodeId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-1 bg-slate-100 rounded mr-3">
                            <Scan className="w-3 h-3 text-slate-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {activeTab === 'types' 
                                ? (item as BarcodeTypeResponseDto).barcodeTypeCode
                                : (item as BarcodeCardResponseDto).barcodeValue}
                            </div>
                            <div className="text-xs text-gray-500">
                              {activeTab === 'types' 
                                ? (item as BarcodeTypeResponseDto).barcodeTypeName
                                : (item as BarcodeCardResponseDto).stockCardName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="text-xs text-gray-500">{activeTab === 'types' 
                            ? (item as BarcodeTypeResponseDto).companyName
                            : (item as BarcodeCardResponseDto).companyName}</div>
                          <div className="text-xs text-gray-500">{activeTab === 'types' 
                            ? (item as BarcodeTypeResponseDto).branchName
                            : (item as BarcodeCardResponseDto).branchName}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {activeTab === 'types' 
                            ? (item as BarcodeTypeResponseDto).subMenuName
                            : (item as BarcodeCardResponseDto).stockCardName}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(item.isActive)}`}>
                          {item.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-xs text-gray-900">
                          {activeTab === 'types' 
                            ? ((item as BarcodeTypeResponseDto).createdDate ? new Date((item as BarcodeTypeResponseDto).createdDate).toLocaleDateString('tr-TR') : '')
                            : ((item as BarcodeCardResponseDto).creationDate ? new Date((item as BarcodeCardResponseDto).creationDate).toLocaleDateString('tr-TR') : '')}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => activeTab === 'types' 
                            ? handleEditBarcodeType(item as BarcodeTypeResponseDto)
                            : handleEditBarcodeCard(item as BarcodeCardResponseDto)}
                          disabled={isLoading}
                          className="text-slate-600 hover:text-slate-800 mr-2 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => activeTab === 'types' 
                            ? handleDeleteBarcodeType((item as BarcodeTypeResponseDto).barcodeTypeId)
                            : handleDeleteBarcodeCard((item as BarcodeCardResponseDto).barcodeId)}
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
                <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, currentData.length)}</span> arası, 
                toplam <span className="font-medium">{currentData.length}</span> kayıt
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
                    {activeTab === 'types' 
                      ? (editingBarcodeType ? 'Barkod Tipi Düzenle' : 'Yeni Barkod Tipi')
                      : (editingBarcodeCard ? 'Barkod Kartı Düzenle' : 'Yeni Barkod Kartı')}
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
                  {/* Barcode Type Information */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-slate-200 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
                      <Scan className="w-4 h-4 mr-2" />
                      Temel Bilgiler
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Barkod Tipi Kodu */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Barkod Tipi Kodu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={barcodeTypeFormData.barcodeTypeCode || ''}
                          onChange={(e) => setBarcodeTypeFormData({...barcodeTypeFormData, barcodeTypeCode: e.target.value})}
                          placeholder="EAN13"
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.barcodeTypeCode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.barcodeTypeCode && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.barcodeTypeCode}
                          </div>
                        )}
                      </div>

                      {/* Barkod Tipi Adı */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Barkod Tipi Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={barcodeTypeFormData.barcodeTypeName || ''}
                          onChange={(e) => setBarcodeTypeFormData({...barcodeTypeFormData, barcodeTypeName: e.target.value})}
                          placeholder="EAN-13, Code 128, QR Code, vb."
                          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all ${formErrors.barcodeTypeName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                        />
                        {formErrors.barcodeTypeName && (
                          <div className="flex items-center mt-1 text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            {formErrors.barcodeTypeName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Settings */}
                  <div className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-950 p-4 rounded-lg border border-gray-300 dark:border-gray-700">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                      <Building2 className="w-4 h-4 mr-2 text-gray-500" />
                      Durum
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Durum */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Durum <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={barcodeTypeFormData.isActive.toString()}
                          onChange={(e) => setBarcodeTypeFormData({...barcodeTypeFormData, isActive: e.target.value === 'true'})}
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
                    {activeTab === 'types' 
                      ? (editingBarcodeType ? 'Güncelle' : 'Kaydet')
                      : (editingBarcodeCard ? 'Güncelle' : 'Kaydet')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Empty State */}
        {currentData.length === 0 && !isLoading && (
          <div className="bg-white rounded border p-8 text-center">
            <div className="text-gray-400 mb-3">
              <Scan className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">
              {activeTab === 'types' ? 'Barkod tipi bulunamadı' : 'Barkod kartı bulunamadı'}
            </h3>
            <p className="text-xs text-gray-600 mb-4">
              {searchTerm || selectedCompany || selectedBranch || selectedStatus
                ? 'Arama kriterlerinizi değiştirin.'
                : activeTab === 'types' ? 'İlk barkod tipinizi oluşturun.' : 'İlk barkod kartınızı oluşturun.'
              }
            </p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              {activeTab === 'types' ? 'Yeni Barkod Tipi' : 'Yeni Barkod Kartı'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockBarcodeType;
