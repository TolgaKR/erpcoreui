import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  AlertCircle,
  CheckCircle,
  Download,
  RefreshCw,
  FileText,
  User,
} from 'lucide-react';
import { AccountMovementDto, DocumentType, DocumentTypeNames } from '../../types/accountMovement';
import { AccountResponseDto } from '../../types/account';
import { ReportService } from '../../services/reportService';
import { AccountService } from '../../services/accountService';
import { useAuth } from '../../context';

const AccountStatementReportPage = () => {
  const { user, loading } = useAuth();
  const [accounts, setAccounts] = useState<AccountResponseDto[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<AccountResponseDto | null>(null);
  const [movements, setMovements] = useState<AccountMovementDto[]>([]);
  const [filteredMovements, setFilteredMovements] = useState<AccountMovementDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  // Filtreler
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocumentType, setSelectedDocumentType] = useState<DocumentType | ''>('');
  const [selectedMainGroupId, setSelectedMainGroupId] = useState('');
  const [selectedMovementType, setSelectedMovementType] = useState<'DEBIT' | 'CREDIT' | ''>('');

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setHours(23, 59, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;
  const [expandedMovementId, setExpandedMovementId] = useState<string | null>(null);

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchAccounts = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountService.getAllAccountsByCompanyAndBranch(companyId, branchId);
      setAccounts(data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      showNotification('error', 'Cari hesaplar yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  const fetchStatement = useCallback(async () => {
    if (!selectedAccountId) {
      showNotification('error', 'Lütfen bir cari hesap seçiniz.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await ReportService.getAccountStatement(selectedAccountId);
      const movementsData = Array.isArray(data) ? data : [];
      setMovements(movementsData);
      
      // Seçili cariyi bul
      const account = accounts.find(a => a.accountId === selectedAccountId);
      setSelectedAccount(account || null);
      
      if (movementsData.length > 0) {
        showNotification('success', `${movementsData.length} adet hareket yüklendi.`);
      } else {
        showNotification('success', 'Bu cari için hareket kaydı bulunamadı.');
      }
    } catch (error: any) {
      console.error('Error fetching account statement:', error);
      showNotification('error', error.response?.data?.message || 'Ekstre yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedAccountId, accounts, showNotification]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    let filtered = [...movements];

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(m =>
        m.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.referenceDocNo?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Belge tipi filtresi
    if (selectedDocumentType) {
      filtered = filtered.filter(m => m.documentType === selectedDocumentType);
    }

    // Cari ana grup filtresi
    if (selectedMainGroupId) {
      filtered = filtered.filter(m => {
        const acc = accounts.find(a => a.accountId === m.accountId);
        return (acc?.mainGroupId || '') === selectedMainGroupId;
      });
    }

    // Hareket filtresi
    if (selectedMovementType) {
      filtered = filtered.filter(m =>
        selectedMovementType === 'DEBIT' ? (m.debit || 0) > 0 : (m.credit || 0) > 0
      );
    }

    // Tarih filtresi
    if (startDate) {
      filtered = filtered.filter(m => new Date(m.date) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(m => new Date(m.date) <= new Date(endDate));
    }

    setFilteredMovements(filtered);
    setCurrentPage(1);
  }, [movements, searchTerm, selectedDocumentType, selectedMainGroupId, selectedMovementType, startDate, endDate, accounts]);

  const handleAccountChange = (accountId: string) => {
    setSelectedAccountId(accountId);
    setMovements([]);
    setFilteredMovements([]);
    setSelectedAccount(null);
    setExpandedMovementId(null);
  };

  const handleRefresh = () => {
    fetchStatement();
  };

  const exportToPDF = () => {
    // TODO: PDF export implementation will be added.
  };

  const exportToCSV = () => {
    const headers = ['Tarih', 'Belge Tipi', 'Cari', 'Borç', 'Alacak', 'Bakiye', 'Para Birimi', 'Belge No', 'Açıklama'];
    const rows = computedMovements.map(m => [
      new Date(m.date).toLocaleString('tr-TR'),
      DocumentTypeNames[m.documentType] || m.documentType,
      m.accountName || '',
      (m.debit || 0).toString(),
      (m.credit || 0).toString(),
      (m.__runningBalance ?? 0).toString(),
      m.currencyCode || 'TRY',
      m.referenceDocNo || m.documentNo || '',
      m.description || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cari-ekstre-${selectedAccount?.accountCode || 'rapor'}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const formatCurrency = (amount: number, currencyCode: string = 'TRY') => {
    const validCurrencyCode = currencyCode && currencyCode !== 'N/A' ? currencyCode : 'TRY';
    try {
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: validCurrencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (error) {
      return `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${validCurrencyCode}`;
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('tr-TR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTotalDebit = () => {
    return filteredMovements.reduce((sum, m) => sum + m.debit, 0);
  };

  const getTotalCredit = () => {
    return filteredMovements.reduce((sum, m) => sum + m.credit, 0);
  };

  const getBalance = () => {
    return getTotalDebit() - getTotalCredit();
  };

  const mainGroups = useMemo(() => {
    const m = new Map<string, string>();
    accounts.forEach(a => {
      if (a.mainGroupId && a.mainGroupName) m.set(a.mainGroupId, a.mainGroupName);
    });
    return Array.from(m.entries()).map(([id, name]) => ({ id, name }));
  }, [accounts]);

  const computedMovements = useMemo(() => {
    // running balance per currency
    const list = [...filteredMovements].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const runningByCurrency = new Map<string, number>();
    return list.map((m) => {
      const cur = (m.currencyCode || 'TRY').toString();
      const prev = runningByCurrency.get(cur) ?? 0;
      const next = prev + (m.debit || 0) - (m.credit || 0);
      runningByCurrency.set(cur, next);
      return Object.assign({}, m, { __runningBalance: next });
    });
  }, [filteredMovements]);

  const paginatedData = computedMovements.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  ) as Array<AccountMovementDto & { __runningBalance?: number }>;

  const totalPages = Math.ceil(filteredMovements.length / ITEMS_PER_PAGE);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600 mx-auto mb-4" />
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Cari Durum Raporu</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Cari hesap ekstresini görüntüleyin ve analiz edin
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isLoading || !selectedAccountId}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-700 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Raporu Getir
            </button>
            <button
              onClick={exportToPDF}
              disabled={filteredMovements.length === 0}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText className="w-4 h-4 mr-1" />
              PDF İndir
            </button>
            <button
              onClick={exportToCSV}
              disabled={filteredMovements.length === 0}
              className="inline-flex items-center px-3 py-1.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 mr-1" />
              CSV İndir
            </button>
          </div>
        </div>
      </div>

      {/* Cari Seçimi */}
      <div className="bg-white rounded border p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={selectedAccountId}
              onChange={(e) => handleAccountChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="">Cari Hesap Seçiniz *</option>
              {accounts.map(account => (
                <option key={account.accountId} value={account.accountId}>
                  {account.accountCode} - {account.accountName}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-gray-50 text-gray-700">
            <span className="font-semibold">Seçili Cari:</span> {selectedAccount?.accountName || '-'}
          </div>
        </div>
      </div>

      {/* Statistics */}
      {selectedAccountId && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Borç</p>
            <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalDebit())}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Toplam Alacak</p>
            <p className="text-xl font-semibold text-gray-900">{formatCurrency(getTotalCredit())}</p>
          </div>
          <div className="bg-white rounded border p-3 flex flex-col items-start">
            <p className="text-xs text-gray-500">Net Bakiye</p>
            <p className="text-xl font-semibold text-gray-900">
              {formatCurrency(Math.abs(getBalance()))} {getBalance() >= 0 ? 'Alacaklı' : 'Borçlu'}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      {selectedAccountId && (
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-center mb-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Başlangıç Tarihi *
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Bitiş Tarihi *
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Belge Tipi
              </label>
              <select
                value={selectedDocumentType}
                onChange={(e) => setSelectedDocumentType(e.target.value as DocumentType | '')}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              >
                <option value="">Tüm Belge Tipleri</option>
                {Object.entries(DocumentTypeNames).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Cari Ana Grup
              </label>
              <select
                value={selectedMainGroupId}
                onChange={(e) => setSelectedMainGroupId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              >
                <option value="">Tüm Cari Ana Grupları</option>
                {mainGroups.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Hareket
              </label>
              <select
                value={selectedMovementType}
                onChange={(e) => setSelectedMovementType(e.target.value as any)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              >
                <option value="">Tüm Hareketler</option>
                <option value="DEBIT">Borç</option>
                <option value="CREDIT">Alacak</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Belge no veya açıklama ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600 mb-3" />
          <p className="text-sm text-gray-600">Rapor yükleniyor...</p>
        </div>
      ) : !selectedAccountId ? (
        <div className="bg-white rounded border p-12 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Cari Hesap Seçiniz</h3>
          <p className="text-sm text-gray-600">Raporu görüntülemek için yukarıdan bir cari hesap seçiniz.</p>
        </div>
      ) : filteredMovements.length === 0 ? (
        <div className="bg-white rounded border p-12 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Rapor Bulunamadı</h3>
          <p className="text-sm text-gray-600 mb-6">
            Raporu görüntülemek için tarih aralığını seçip "Raporu Getir" butonuna tıklayın.
          </p>
          <button
            onClick={handleRefresh}
            disabled={isLoading || !selectedAccountId}
            className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-700 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Raporu Getir
          </button>
        </div>
      ) : (
        <>
          {/* Table View */}
          <div className="bg-white rounded border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TARİH</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CARİ</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">BORÇ</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">ALACAK</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">BAKİYE</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PARA BİRİMİ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedData.map((movement, index) => {
                    const docTypeName = DocumentTypeNames[movement.documentType as DocumentType] || (movement.documentType as any);
                    const balance = movement.__runningBalance ?? 0;
                    return (
                      <>
                        <tr key={`${movement.movementId}-${index}`} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{formatDateTime(movement.date)}</div>
                            <div className="text-xs text-gray-500 mt-0.5">{docTypeName}</div>
                            <button
                              type="button"
                              onClick={() => setExpandedMovementId(prev => (prev === movement.movementId ? null : movement.movementId))}
                              className="mt-1 text-xs text-slate-600 hover:text-slate-800 inline-flex items-center"
                            >
                              {expandedMovementId === movement.movementId ? '−' : '+'} <span className="ml-1">Detay</span>
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{movement.accountName || selectedAccount?.accountName || '-'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="text-sm font-semibold text-gray-900">
                              {(movement.debit || 0) > 0 ? formatCurrency(movement.debit, movement.currencyCode) : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="text-sm font-semibold text-gray-900">
                              {(movement.credit || 0) > 0 ? formatCurrency(movement.credit, movement.currencyCode) : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="text-sm font-semibold text-gray-900">
                              {formatCurrency(Math.abs(balance), movement.currencyCode)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {balance >= 0 ? 'Alacaklı' : 'Borçlu'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{movement.currencyCode || 'TRY'}</div>
                          </td>
                        </tr>

                        {expandedMovementId === movement.movementId && (
                          <tr className="bg-white">
                            <td colSpan={6} className="px-6 pb-5">
                              <div className="mt-2 border border-gray-200 rounded-md p-4 bg-white">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                  <div className="space-y-4">
                                    <div>
                                      <div className="text-xs text-gray-500">Belge No</div>
                                      <div className="text-sm font-semibold text-gray-900">{movement.documentNo || '-'}</div>
                                    </div>
                                    <div>
                                      <div className="text-xs text-gray-500">Tutar</div>
                                      <div className="text-sm font-semibold text-gray-900">
                                        {formatCurrency(movement.amount || 0, movement.currencyCode)}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-xs text-gray-500">Açıklama</div>
                                      <div className="text-sm text-gray-900">{movement.description || '-'}</div>
                                    </div>
                                  </div>

                                  <div className="space-y-4">
                                    <div>
                                      <div className="text-xs text-gray-500">Referans Belge No</div>
                                      <div className="text-sm font-semibold text-gray-900">{movement.referenceDocNo || '-'}</div>
                                    </div>
                                    <div>
                                      <div className="text-xs text-gray-500">Vade Tarihi</div>
                                      <div className="text-sm font-semibold text-gray-900">
                                        {movement.dueDate ? formatDate(movement.dueDate) : '-'}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="space-y-4">
                                    <div>
                                      <div className="text-xs text-gray-500">İşlem Tipi</div>
                                      <div className="text-sm font-semibold text-gray-900">
                                        {(movement.credit || 0) > 0 ? 'Alacak' : 'Borç'}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded border px-4 py-3 mt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Sayfa <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span>
                  {' '}(<span className="font-medium">{filteredMovements.length}</span> kayıt)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Önceki
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Sonraki
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
};

export default AccountStatementReportPage;

