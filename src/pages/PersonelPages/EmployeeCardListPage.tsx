import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit, Trash2, User, Building2, Hash, Download, AlertCircle, CheckCircle, Briefcase, DollarSign
} from 'lucide-react';
import EmployeeModal from '../../modals/employee/EmployeeModal';
import { EmployeeResponseDto, EmployeeRequestDto } from '../../types/employee';
import { EmployeeTypeResponseDto } from '../../types/employeeType';
import { EmployeeService } from '../../services/employeeService';
import { EmployeeTypeService } from '../../services/employeeTypeService';
import { useAuth } from '../../context';

interface FormErrors {
  [key: string]: string;
}

const EmployeeCardListPage: React.FC = () => {
  const { user, loading } = useAuth();
  
  const [employees, setEmployees] = useState<EmployeeResponseDto[]>([]);
  const [employeeTypes, setEmployeeTypes] = useState<EmployeeTypeResponseDto[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployeeTypeId, setSelectedEmployeeTypeId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeResponseDto | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const fetchEmployees = useCallback(async () => {
    if (!companyId || !branchId) return;
    setIsLoading(true);
    try {
      const data = await EmployeeService.getAllEmployeesByCompanyAndBranch(companyId, branchId);
      console.log('Fetched employees:', data); // Debug log
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      showNotification('error', 'Çalışan kartları yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId, showNotification]);

  const fetchEmployeeTypes = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await EmployeeTypeService.getAllEmployeeTypesByCompanyAndBranch(companyId, branchId);
      console.log('Fetched employee types:', data); // Debug log
      setEmployeeTypes(data);
    } catch (error) {
      console.error('Error fetching employee types:', error);
      showNotification('error', 'Çalışan tipleri yüklenirken bir hata oluştu.');
    }
  }, [companyId, branchId, showNotification]);

  useEffect(() => {
    fetchEmployees();
    fetchEmployeeTypes();
  }, [fetchEmployees, fetchEmployeeTypes]);

  useEffect(() => {
    const filtered = employees.filter(employee => {
      const matchesSearch = !searchTerm ||
        employee.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.employeeSurname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.employeeCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = !selectedEmployeeTypeId || employee.employeeTypeId === selectedEmployeeTypeId;
      const matchesStatus = !selectedStatus ||
        (selectedStatus === 'ACTIVE' && employee.isActive) ||
        (selectedStatus === 'INACTIVE' && !employee.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
    setFilteredEmployees(filtered);
  }, [searchTerm, selectedEmployeeTypeId, selectedStatus, employees]);

  const validateForm = (data: EmployeeRequestDto): boolean => {
    const errors: FormErrors = {};
    if (!data.employeeCode) errors.employeeCode = 'Çalışan Kodu gereklidir.';
    if (!data.employeeName) errors.employeeName = 'Çalışan Adı gereklidir.';
    if (!data.employeeSurname) errors.employeeSurname = 'Çalışan Soyadı gereklidir.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (modalFormData: EmployeeRequestDto) => {
    if (!validateForm(modalFormData)) {
      showNotification('error', 'Lütfen form hatalarını düzeltin.');
      return;
    }

    setIsLoading(true);
    
    try {
      if (editingEmployee) {
        const updatedEmployee = await EmployeeService.updateEmployee(editingEmployee.employeeId, modalFormData);
        setEmployees(prev => prev.map(e => 
          e.employeeId === updatedEmployee.employeeId ? updatedEmployee : e
        ));
        showNotification('success', 'Çalışan kartı güncellendi');
      } else {
        const newEmployee = await EmployeeService.createEmployee(modalFormData);
        setEmployees(prev => [newEmployee, ...prev]);
        // Eğer backend ilk şifreyi döndüyse, admin'e göster
        if (newEmployee.initialPassword) {
          showNotification('success', `Yeni çalışan kartı eklendi. Giriş şifresi: ${newEmployee.initialPassword}`);
        } else {
          showNotification('success', 'Yeni çalışan kartı eklendi');
        }
      }
      
      resetForm();
      fetchEmployees();
    } catch (error) {
      console.error('API call error:', error);
      showNotification('error', 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (employee: EmployeeResponseDto) => {
    setEditingEmployee(employee);
    setIsModalOpen(true);
    setFormErrors({});
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu çalışan kartını silmek istediğinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        await EmployeeService.deleteEmployee(id);
        setEmployees(prev => prev.filter(e => e.employeeId !== id));
        showNotification('success', 'Çalışan kartı silindi');
      } catch (error) {
        console.error('API call error:', error);
        showNotification('error', 'Bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEditingEmployee(null);
    setIsModalOpen(false);
    setFormErrors({});
  };

  const exportData = () => {
    const csv = [
      ['Çalışan Kodu', 'Adı Soyadı', 'Çalışan Tipi', 'Vergi Dairesi No', 'Maaş', 'Durum'],
      ...filteredEmployees.map(e => [
        e.employeeCode, `${e.employeeName} ${e.employeeSurname}`, e.employeeTypeName || 'Bilinmiyor',
        e.taxofficeNumber || '', e.employeeSalary?.toString() || '', e.isActive ? 'Aktif' : 'Pasif'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calisan_kartlari.csv';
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
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Çalışan Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Şirket çalışan kartlarını yönetin</p>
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
                Yeni Çalışan Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {/* Toplam Çalışan */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-slate-100 rounded mr-3">
                <User className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Toplam Çalışan</p>
                <p className="text-lg font-semibold text-gray-900">{employees.length}</p>
              </div>
            </div>
          </div>

          {/* Aktif Çalışan */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-emerald-100 rounded mr-3">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Aktif Çalışan</p>
                <p className="text-lg font-semibold text-gray-900">
                  {employees.filter(e => e.isActive).length}
                </p>
              </div>
            </div>
          </div>

          {/* Pasif Çalışan */}
          <div className="bg-white rounded border p-3">
            <div className="flex items-center">
              <div className="p-1.5 bg-red-100 rounded mr-3">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Pasif Çalışan</p>
                <p className="text-lg font-semibold text-gray-900">
                  {employees.filter(e => !e.isActive).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Çalışan ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              <option value="">Tüm Durumlar</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Pasif</option>
            </select>
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mb-4"></div>
            <span className="text-sm text-gray-600">Çalışan kartları yükleniyor...</span>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Çalışan bulunamadı</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Arama kriterlerinize uygun çalışan bulunamadı.' : 'Henüz çalışan kartı eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Çalışanı Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
                {filteredEmployees.map((employee) => (
                  <div
                    key={employee.employeeId}
                    className="bg-white rounded border hover:shadow-sm transition-shadow p-3"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                        <div className="p-1 bg-slate-100 rounded border border-slate-200">
                          <User className="w-3 h-3 text-slate-600" />
                        </div>
                        <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium border border-slate-200 text-slate-700">
                          #{employee.employeeCode}
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEdit(employee)}
                          className="text-slate-600 hover:text-slate-800 disabled:opacity-50"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(employee.employeeId)}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs text-gray-500 font-mono mb-1">
                        #{employee.employeeCode}
                      </p>
                      <h3 className="font-medium text-gray-900 text-sm leading-tight">
                        {employee.employeeName} {employee.employeeSurname}
                      </h3>
                    </div>

                    <div className="space-y-1 mb-3">
                      {/* Durum */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">Durum:</span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                            employee.isActive
                              ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                              : 'bg-red-100 text-red-700 border-red-200'
                          }`}
                        >
                          {employee.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </div>
                    </div>

                    {/* Oluşturulma Tarihi */}
                    <div className="text-xs text-gray-500 border-t pt-2">
                      <p>
                        {employee.creationDate
                          ? `Tarih: ${new Date(employee.creationDate).toLocaleDateString('tr-TR')}`
                          : ''}
                      </p>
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
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Çalışan Bilgisi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Tipi & Vergi No
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Maaş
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
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredEmployees.map((employee) => (
                        <tr key={employee.employeeId} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center mr-3">
                                <User className="w-4 h-4 text-slate-600" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {employee.employeeName} {employee.employeeSurname}
                                </div>
                                <div className="text-xs text-gray-500">
                                  #{employee.employeeCode}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div>{employee.employeeTypeName || 'Bilinmiyor'}</div>
                              {employee.taxofficeNumber && (
                                <div className="text-xs text-gray-500">Vergi No: {employee.taxofficeNumber}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {employee.employeeSalary?.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' }) || 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="mb-1">
                                Şirket: {employee.companyName}
                              </div>
                              <div className="mb-1 text-gray-500">
                                Şube: {employee.branchName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${employee.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {employee.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEdit(employee)}
                                className="text-gray-400 hover:text-blue-600"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(employee.employeeId)}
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

        {/* EmployeeModal */}
        <EmployeeModal
          open={isModalOpen}
          onClose={resetForm}
          onSubmit={handleSubmit}
          initialData={editingEmployee}
          loading={isLoading}
          errors={formErrors}
          employeeTypes={employeeTypes}
          companyId={companyId}
          branchId={branchId}
        />
      </div>
    </div>
  );
};

export default EmployeeCardListPage;