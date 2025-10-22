import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Filter, Edit, Trash2, User, Building2, Hash, Download, AlertCircle, CheckCircle, Briefcase, DollarSign
} from 'lucide-react';
import EmployeeModal from '../../modals/employee/EmployeeModal';
import { EmployeeResponseDto, EmployeeRequestDto } from '../../types/employee';
import { EmployeeTypeResponseDto } from '../../types/employeeType';
import { EmployeeService } from '../../services/employeeService';
import { EmployeeTypeService } from '../../services/employeeTypeService';
import { useAuth } from '../../context/AuthContext';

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
        showNotification('success', 'Yeni çalışan kartı eklendi');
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
      ['Çalışan Kodu', 'Adı Soyadı', 'Çalışan Tipi', 'Vergi Dairesi No', 'Maaş', 'Durum', 'Şirket Kodu', 'Şube Kodu'],
      ...filteredEmployees.map(e => [
        e.employeeCode, `${e.employeeName} ${e.employeeSurname}`, e.employeeTypeName || 'Bilinmiyor',
        e.taxofficeNumber || '', e.employeeSalary?.toString() || '', e.isActive ? 'Aktif' : 'Pasif',
        e.companyId, e.branchId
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
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Çalışan Kartları</h1>
              <p className="text-sm text-gray-600 mt-0.5">Şirket çalışan kartlarını yönetin</p>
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
                Yeni Çalışan Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Toplam Çalışan</p>
              <p className="text-lg font-semibold text-gray-900">{employees.length}</p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Aktif Çalışan</p>
              <p className="text-lg font-semibold text-green-600">
                {employees.filter(e => e.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Pasif Çalışan</p>
              <p className="text-lg font-semibold text-red-600">
                {employees.filter(e => !e.isActive).length}
              </p>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 md:col-span-2">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Farklı Çalışan Tipi</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Set(employees.map(e => e.employeeTypeName)).size}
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
                  placeholder="Çalışan ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <select
              value={selectedEmployeeTypeId}
              onChange={(e) => setSelectedEmployeeTypeId(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">Tüm Çalışan Tipleri</option>
              {employeeTypes.map(type => (
                <option key={type.employeeTypeId} value={type.employeeTypeId}>{type.typeName}</option>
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
              {filteredEmployees.length} çalışan bulundu
              {searchTerm && ` (${searchTerm} için arama sonucu)`}
            </span>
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
        ) : filteredEmployees.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Çalışan bulunamadı</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Arama kriterlerinize uygun çalışan bulunamadı.' : 'Henüz çalışan kartı eklenmemiş.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Çalışanı Ekle
            </button>
          </div>
        ) : (
          <>
            {/* Cards View */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                {filteredEmployees.map((employee) => (
                  <div key={employee.employeeId} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    {/* Card Header */}
                    <div className="p-4 border-b border-gray-100">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-900">
                                {employee.employeeName} {employee.employeeSurname}
                              </h3>
                              <p className="text-xs text-gray-500">#{employee.employeeCode}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEdit(employee)}
                            className="p-1.5 text-gray-400 hover:text-slate-600 hover:bg-slate-50 rounded"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(employee.employeeId)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Status Badge */}
                      <div className="mt-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          employee.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {employee.isActive ? 'Aktif' : 'Pasif'}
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
                        <span>{employee.companyName} ({employee.companyId})</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Building2 className="w-3 h-3 text-gray-400" />
                          <span>Şube:</span>
                        </div>
                        <span>{employee.branchName} ({employee.branchId})</span>
                      </div>
                      {employee.employeeTypeName && (
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Briefcase className="w-3 h-3 text-gray-400" />
                            <span>Tipi:</span>
                          </div>
                          <span>{employee.employeeTypeName}</span>
                        </div>
                      )}
                      {employee.taxofficeNumber && (
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Hash className="w-3 h-3 text-gray-400" />
                            <span>Vergi No:</span>
                          </div>
                          <span>{employee.taxofficeNumber}</span>
                        </div>
                      )}
                      {employee.employeeSalary !== undefined && (
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-3 h-3 text-gray-400" />
                            <span>Maaş:</span>
                          </div>
                          <span>{employee.employeeSalary.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</span>
                        </div>
                      )}
                      {employee.subMenuName && (
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Hash className="w-3 h-3 text-gray-400" />
                            <span>Alt Menü:</span>
                          </div>
                          <span>{employee.subMenuName} ({employee.subMenuId})</span>
                        </div>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          Oluşturulma: {new Date(employee.creationDate).toLocaleDateString('tr-TR')}
                        </span>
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
                              {employee.employeeSalary !== undefined ? employee.employeeSalary.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' }) : 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="mb-1">
                                Şirket: {employee.companyName} ({employee.companyId})
                              </div>
                              <div className="mb-1 text-gray-500">
                                Şube: {employee.branchName} ({employee.branchId})
                              </div>
                              {employee.subMenuName && (
                                <div className="text-xs text-gray-500">
                                  Alt Menü: {employee.subMenuName} ({employee.subMenuId})
                                </div>
                              )}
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

        {/* Modal */}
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