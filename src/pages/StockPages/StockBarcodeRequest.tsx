import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, Filter, Download, Upload, Save, X, AlertCircle, CheckCircle } from 'lucide-react';

// TypeScript interfaces matching your Java DTOs
interface StockBarcodeResponse {
  id: string;
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  createdAt: string;
  barcodeCode: string;
  stockCode: string;
  barcodeType: string;
  barcodeUnit: string;
  isMasterBarcode: boolean;
  branchCode: string;
  companyCode: string;
}

interface StockBarcodeRequest {
  menuId: string;
  mainMenuId: string;
  createdUserId: string;
  barcodeCode: string;
  stockCode: string;
  barcodeType: string;
  barcodeUnit: string;
  isMasterBarcode: boolean;
  branchCode: string;
  companyCode: string;
}

interface FormErrors {
  [key: string]: string;
}

const StockBarcodeManagement: React.FC = () => {
  const [barcodes, setBarcodes] = useState<StockBarcodeResponse[]>([]);
  const [filteredBarcodes, setFilteredBarcodes] = useState<StockBarcodeResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBarcodeType, setSelectedBarcodeType] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBarcode, setEditingBarcode] = useState<StockBarcodeResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  const [formData, setFormData] = useState<StockBarcodeRequest>({
    menuId: '',
    mainMenuId: '',
    createdUserId: '',
    barcodeCode: '',
    stockCode: '',
    barcodeType: 'EAN13',
    barcodeUnit: 'ADET',
    isMasterBarcode: false,
    branchCode: '',
    companyCode: ''
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Validation rules matching Java annotations
  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    // Menu ID validation
    if (!formData.menuId.trim()) {
      errors.menuId = 'Menu ID cannot be blank';
    } else if (formData.menuId.length > 36) {
      errors.menuId = 'Menu ID must be max 36 characters';
    }

    // Main Menu ID validation
    if (!formData.mainMenuId.trim()) {
      errors.mainMenuId = 'Main Menu ID cannot be blank';
    } else if (formData.mainMenuId.length > 36) {
      errors.mainMenuId = 'Main Menu ID must be max 36 characters';
    }

    // Created User ID validation
    if (!formData.createdUserId.trim()) {
      errors.createdUserId = 'Created User ID cannot be blank';
    } else if (formData.createdUserId.length > 36) {
      errors.createdUserId = 'Created User ID must be max 36 characters';
    }

    // Barcode code validation
    if (!formData.barcodeCode.trim()) {
      errors.barcodeCode = 'Barcode code cannot be blank';
    } else if (formData.barcodeCode.length > 50) {
      errors.barcodeCode = 'Barcode code must be max 50 characters';
    }

    // Stock code validation
    if (!formData.stockCode.trim()) {
      errors.stockCode = 'Stock code cannot be blank';
    } else if (formData.stockCode.length > 50) {
      errors.stockCode = 'Stock code must be max 50 characters';
    }

    // Barcode type validation
    if (!formData.barcodeType.trim()) {
      errors.barcodeType = 'Barcode type cannot be blank';
    } else if (formData.barcodeType.length > 20) {
      errors.barcodeType = 'Barcode type must be max 20 characters';
    }

    // Barcode unit validation
    if (!formData.barcodeUnit.trim()) {
      errors.barcodeUnit = 'Barcode unit cannot be blank';
    } else if (formData.barcodeUnit.length > 10) {
      errors.barcodeUnit = 'Barcode unit must be max 10 characters';
    }

    // Branch code validation
    if (!formData.branchCode.trim()) {
      errors.branchCode = 'Branch code cannot be blank';
    } else if (formData.branchCode.length > 10) {
      errors.branchCode = 'Branch code must be max 10 characters';
    }

    // Company code validation
    if (!formData.companyCode.trim()) {
      errors.companyCode = 'Company code cannot be blank';
    } else if (formData.companyCode.length > 10) {
      errors.companyCode = 'Company code must be max 10 characters';
    }

    // isMasterBarcode is handled by boolean type, no additional validation needed

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Mock data - gerçek uygulamada API'den gelecek
  useEffect(() => {
    const mockData: StockBarcodeResponse[] = [
      {
        id: '1',
        menuId: 'MENU-001-ABC123',
        mainMenuId: 'MAIN-001-XYZ789',
        createdUserId: 'USER-001-DEF456',
        createdAt: '2024-01-15T10:30:00',
        barcodeCode: '8690123456789',
        stockCode: 'STK-001-LAPTOP',
        barcodeType: 'EAN13',
        barcodeUnit: 'ADET',
        isMasterBarcode: true,
        branchCode: 'BR001',
        companyCode: 'COMP001'
      },
      {
        id: '2',
        menuId: 'MENU-002-GHI789',
        mainMenuId: 'MAIN-001-XYZ789',
        createdUserId: 'USER-002-JKL012',
        createdAt: '2024-01-16T14:20:00',
        barcodeCode: '1234567890123',
        stockCode: 'STK-002-MOUSE',
        barcodeType: 'CODE128',
        barcodeUnit: 'ADET',
        isMasterBarcode: false,
        branchCode: 'BR002',
        companyCode: 'COMP001'
      },
      {
        id: '3',
        menuId: 'MENU-003-MNO345',
        mainMenuId: 'MAIN-002-PQR678',
        createdUserId: 'USER-001-DEF456',
        createdAt: '2024-01-17T09:15:00',
        barcodeCode: '9876543210987',
        stockCode: 'STK-003-KEYBOARD',
        barcodeType: 'EAN13',
        barcodeUnit: 'ADET',
        isMasterBarcode: true,
        branchCode: 'BR001',
        companyCode: 'COMP002'
      }
    ];
    setBarcodes(mockData);
    setFilteredBarcodes(mockData);
  }, []);

  // Filtreleme
  useEffect(() => {
    const filtered = barcodes.filter(barcode => {
      return (
        (barcode.barcodeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         barcode.stockCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
         barcode.menuId.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedBarcodeType === '' || barcode.barcodeType === selectedBarcodeType) &&
        (selectedBranch === '' || barcode.branchCode === selectedBranch)
      );
    });
    setFilteredBarcodes(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedBarcodeType, selectedBranch, barcodes]);

  // Pagination
  const totalPages = Math.ceil(filteredBarcodes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredBarcodes.slice(startIndex, endIndex);

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('error', 'Lütfen form hatalarını düzeltin');
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (editingBarcode) {
        // Güncelleme
        const updatedBarcode: StockBarcodeResponse = {
          ...editingBarcode,
          ...formData,
          createdAt: new Date().toISOString()
        };
        setBarcodes(prev => prev.map(b => b.id === editingBarcode.id ? updatedBarcode : b));
        showNotification('success', 'Barkod başarıyla güncellendi');
      } else {
        // Yeni ekleme
        const newBarcode: StockBarcodeResponse = {
          id: Date.now().toString(),
          ...formData,
          createdAt: new Date().toISOString()
        };
        setBarcodes(prev => [newBarcode, ...prev]);
        showNotification('success', 'Yeni barkod başarıyla eklendi');
      }
      
      resetForm();
    } catch {
      showNotification('error', 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (barcode: StockBarcodeResponse) => {
    setEditingBarcode(barcode);
    setFormData({
      menuId: barcode.menuId,
      mainMenuId: barcode.mainMenuId,
      createdUserId: barcode.createdUserId,
      barcodeCode: barcode.barcodeCode,
      stockCode: barcode.stockCode,
      barcodeType: barcode.barcodeType,
      barcodeUnit: barcode.barcodeUnit,
      isMasterBarcode: barcode.isMasterBarcode,
      branchCode: barcode.branchCode,
      companyCode: barcode.companyCode
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu barkodu silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        setBarcodes(prev => prev.filter(b => b.id !== id));
        showNotification('success', 'Barkod başarıyla silindi');
      } catch {
        showNotification('error', 'Silme işlemi sırasında bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      menuId: '',
      mainMenuId: '',
      createdUserId: '',
      barcodeCode: '',
      stockCode: '',
      barcodeType: 'EAN13',
      barcodeUnit: 'ADET',
      isMasterBarcode: false,
      branchCode: '',
      companyCode: ''
    });
    setFormErrors({});
    setEditingBarcode(null);
    setIsModalOpen(false);
  };

  const exportData = () => {
    const csvContent = [
      ['Menu ID', 'Main Menu ID', 'Barkod Kodu', 'Stok Kodu', 'Barkod Tipi', 'Birim', 'Ana Barkod', 'Şube', 'Şirket', 'Oluşturan Kullanıcı', 'Oluşturma Tarihi'],
      ...filteredBarcodes.map(b => [
        b.menuId,
        b.mainMenuId,
        b.barcodeCode,
        b.stockCode,
        b.barcodeType,
        b.barcodeUnit,
        b.isMasterBarcode ? 'Evet' : 'Hayır',
        b.branchCode,
        b.companyCode,
        b.createdUserId,
        new Date(b.createdAt).toLocaleDateString('tr-TR')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stok_barkod_listesi_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const InputField = ({ 
    label, 
    name, 
    type = 'text', 
    required = false, 
    maxLength, 
    placeholder,
    children 
  }: {
    label: string;
    name: keyof StockBarcodeRequest;
    type?: string;
    required?: boolean;
    maxLength?: number;
    placeholder?: string;
    children?: React.ReactNode;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children || (
        <input
          type={type}
          value={formData[name] as string}
          onChange={(e) => setFormData({...formData, [name]: e.target.value})}
          maxLength={maxLength}
          placeholder={placeholder}
          className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            formErrors[name] ? 'border-red-500' : 'border-gray-300'
          }`}
        />
      )}
      {formErrors[name] && (
        <div className="flex items-center mt-1 text-sm text-red-600">
          <AlertCircle className="w-4 h-4 mr-1" />
          {formErrors[name]}
        </div>
      )}
      {maxLength && (
        <div className="text-xs text-gray-500 mt-1">
          {(formData[name] as string).length}/{maxLength} karakter
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
              )}
              <span className={`text-sm font-medium ${
                notification.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {notification.message}
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Stok Barkod Yönetim Sistemi</h1>
              <p className="text-gray-600 mt-1">Stok barkodlarını profesyonelce yönetin ve takip edin</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={exportData}
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="w-4 h-4 mr-2" />
                CSV İndir
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Yeni Barkod Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Filter className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Toplam Barkod</p>
                <p className="text-2xl font-bold text-gray-900">{barcodes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Ana Barkodlar</p>
                <p className="text-2xl font-bold text-gray-900">
                  {barcodes.filter(b => b.isMasterBarcode).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Search className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Filtrelenmiş</p>
                <p className="text-2xl font-bold text-gray-900">{filteredBarcodes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Upload className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Aktif Şubeler</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Set(barcodes.map(b => b.branchCode)).size}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Barkod, stok kodu veya menu ID ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={selectedBarcodeType}
              onChange={(e) => setSelectedBarcodeType(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tüm Barkod Tipleri</option>
              <option value="EAN13">EAN13</option>
              <option value="CODE128">CODE128</option>
              <option value="QR">QR Code</option>
              <option value="CODE39">CODE39</option>
            </select>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tüm Şubeler</option>
              <option value="BR001">Şube 001</option>
              <option value="BR002">Şube 002</option>
              <option value="BR003">Şube 003</option>
            </select>
            <div className="text-sm text-gray-600 flex items-center">
              <Filter className="w-4 h-4 mr-2" />
              {filteredBarcodes.length} kayıt listeleniyor
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Barkod Bilgisi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stok Detayları
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Menu Bilgisi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Organizasyon
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Oluşturma
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentItems.map((barcode) => (
                  <tr key={barcode.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {barcode.barcodeCode}
                        </div>
                        <div className="flex items-center mt-1">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {barcode.barcodeType}
                          </span>
                          <span className="ml-2 text-xs text-gray-500">
                            {barcode.barcodeUnit}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {barcode.stockCode}
                        </div>
                        <div className="mt-1">
                          {barcode.isMasterBarcode ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Ana Barkod
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              Alt Barkod
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">{barcode.menuId}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Ana: {barcode.mainMenuId}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">Şube: {barcode.branchCode}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Şirket: {barcode.companyCode}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div>{new Date(barcode.createdAt).toLocaleDateString('tr-TR')}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {barcode.createdUserId}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEdit(barcode)}
                        disabled={isLoading}
                        className="text-indigo-600 hover:text-indigo-900 mr-3 disabled:opacity-50"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(barcode.id)}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(endIndex, filteredBarcodes.length)}</span> arası, 
                  toplam <span className="font-medium">{filteredBarcodes.length}</span> kayıt gösteriliyor
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Önceki
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Sayfa {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Sonraki
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-medium text-gray-900">
                    {editingBarcode ? 'Barkod Düzenle' : 'Yeni Barkod Ekle'}
                  </h3>
                  <button
                    onClick={resetForm}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Menu ID */}
                    <InputField
                      label="Menu ID"
                      name="menuId"
                      required
                      maxLength={36}
                      placeholder="Örn: MENU-001-ABC123"
                    />

                    {/* Main Menu ID */}
                    <InputField
                      label="Ana Menu ID"
                      name="mainMenuId"
                      required
                      maxLength={36}
                      placeholder="Örn: MAIN-001-XYZ789"
                    />

                    {/* Created User ID */}
                    <InputField
                      label="Oluşturan Kullanıcı ID"
                      name="createdUserId"
                      required
                      maxLength={36}
                      placeholder="Örn: USER-001-DEF456"
                    />

                    {/* Barcode Code */}
                    <InputField
                      label="Barkod Kodu"
                      name="barcodeCode"
                      required
                      maxLength={50}
                      placeholder="Örn: 8690123456789"
                    />

                    {/* Stock Code */}
                    <InputField
                      label="Stok Kodu"
                      name="stockCode"
                      required
                      maxLength={50}
                      placeholder="Örn: STK-001-LAPTOP"
                    />

                    {/* Barcode Type */}
                    <InputField
                      label="Barkod Tipi"
                      name="barcodeType"
                      required
                      maxLength={20}
                    >
                      <select
                        value={formData.barcodeType}
                        onChange={(e) => setFormData({...formData, barcodeType: e.target.value})}
                        className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          formErrors.barcodeType ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="EAN13">EAN13</option>
                        <option value="CODE128">CODE128</option>
                        <option value="QR">QR Code</option>
                        <option value="CODE39">CODE39</option>
                        <option value="UPC">UPC</option>
                      </select>
                    </InputField>

                    {/* Barcode Unit */}
                    <InputField
                      label="Barkod Birimi"
                      name="barcodeUnit"
                      required
                      maxLength={10}
                    >
                      <select
                        value={formData.barcodeUnit}
                        onChange={(e) => setFormData({...formData, barcodeUnit: e.target.value})}
                        className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          formErrors.barcodeUnit ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="ADET">ADET</option>
                        <option value="KG">KG</option>
                        <option value="LITRE">LITRE</option>
                        <option value="METRE">METRE</option>
                        <option value="M2">M²</option>
                        <option value="M3">M³</option>
                        <option value="TON">TON</option>
                      </select>
                    </InputField>

                    {/* Branch Code */}
                    <InputField
                      label="Şube Kodu"
                      name="branchCode"
                      required
                      maxLength={10}
                      placeholder="Örn: BR001"
                    />

                    {/* Company Code */}
                    <InputField
                      label="Şirket Kodu"
                      name="companyCode"
                      required
                      maxLength={10}
                      placeholder="Örn: COMP001"
                    />
                  </div>

                  {/* Master Barcode Checkbox */}
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <input
                      type="checkbox"
                      id="isMasterBarcode"
                      checked={formData.isMasterBarcode}
                      onChange={(e) => setFormData({...formData, isMasterBarcode: e.target.checked})}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isMasterBarcode" className="ml-3 block text-sm text-gray-900">
                      <span className="font-medium">Ana Barkod</span>
                      <span className="block text-xs text-gray-500 mt-1">
                        Bu barkodun ana barkod olarak işaretlenmesini istiyorsanız seçin
                      </span>
                    </label>
                  </div>

                  {/* Form Actions */}
                  <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={resetForm}
                      disabled={isLoading}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isLoading && (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      )}
                      <Save className="w-4 h-4 mr-2" />
                      {editingBarcode ? 'Güncelle' : 'Kaydet'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockBarcodeManagement;