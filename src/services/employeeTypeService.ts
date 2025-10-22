import axiosInstance from '../config/axiosConfig';
import { EmployeeTypeRequestDto, EmployeeTypeResponseDto } from '../types/employeeType';

const API_URL = '/api/employee-types';

export const EmployeeTypeService = {
  // Belirli bir şirkete ait tüm çalışan tipi kartlarını getirir.
  getAllEmployeeTypesByCompany: async (companyId: string): Promise<EmployeeTypeResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as EmployeeTypeResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: EmployeeTypeResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: EmployeeTypeResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching employee types:', error);
      return [];
    }
  },

  // Belirli bir şirket ve şubeye ait tüm çalışan tipi kartlarını getirir.
  getAllEmployeeTypesByCompanyAndBranch: async (companyId: string, branchId: string): Promise<EmployeeTypeResponseDto[]> => {
    try {
      const response = await axiosInstance.get(`${API_URL}/company/${companyId}/branch/${branchId}`);
      const data: unknown = response.data;
      if (Array.isArray(data)) return data as EmployeeTypeResponseDto[];
      if (Array.isArray((data as { content?: unknown[] })?.content)) return (data as { content: EmployeeTypeResponseDto[] }).content;
      if (Array.isArray((data as { data?: unknown[] })?.data)) return (data as { data: EmployeeTypeResponseDto[] }).data;
      return [];
    } catch (error) {
      console.error('Error fetching employee types by company and branch:', error);
      return [];
    }
  },

  // Belirli bir çalışan tipi kartını ID'sine göre getirir.
  getEmployeeTypeById: async (employeeTypeId: string): Promise<EmployeeTypeResponseDto> => {
    try {
      const response = await axiosInstance.get<EmployeeTypeResponseDto>(`${API_URL}/${employeeTypeId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching employee type with ID ${employeeTypeId}:`, error);
      throw error;
    }
  },

  // Yeni bir çalışan tipi kartı oluşturur.
  createEmployeeType: async (employeeType: EmployeeTypeRequestDto): Promise<EmployeeTypeResponseDto> => {
    try {
      const response = await axiosInstance.post<EmployeeTypeResponseDto>(API_URL, employeeType);
      return response.data;
    } catch (error) {
      console.error('Error creating employee type:', error);
      throw error;
    }
  },

  // Mevcut bir çalışan tipi kartını günceller.
  updateEmployeeType: async (employeeTypeId: string, employeeType: EmployeeTypeRequestDto): Promise<EmployeeTypeResponseDto> => {
    try {
      const response = await axiosInstance.put<EmployeeTypeResponseDto>(`${API_URL}/${employeeTypeId}`, employeeType);
      return response.data;
    } catch (error) {
      console.error(`Error updating employee type with ID ${employeeTypeId}:`, error);
      throw error;
    }
  },

  // Belirli bir çalışan tipi kartını siler.
  deleteEmployeeType: async (employeeTypeId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`${API_URL}/${employeeTypeId}`);
    } catch (error) {
      console.error(`Error deleting employee type with ID ${employeeTypeId}:`, error);
      throw error;
    }
  },
};



