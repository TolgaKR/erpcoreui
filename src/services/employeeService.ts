import axiosInstance from '../config/axiosConfig';
import { EmployeeRequestDto, EmployeeResponseDto } from '../types/employee';

export const EmployeeService = {
  // Belirli bir şirket ve şubeye ait tüm çalışan kartlarını getirir.
  getAllEmployeesByCompanyAndBranch: async (companyId: string, branchId: string): Promise<EmployeeResponseDto[]> => {
    try {
      const response = await axiosInstance.get<EmployeeResponseDto[]>(`/v1/employees/company/${companyId}/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  },

  // Tüm çalışan kartlarını getirir.
  getAllEmployees: async (): Promise<EmployeeResponseDto[]> => {
    try {
      const response = await axiosInstance.get<EmployeeResponseDto[]>('/v1/employees');
      return response.data;
    } catch (error) {
      console.error('Error fetching all employees:', error);
      throw error;
    }
  },

  // Belirli bir çalışan kartını ID'sine göre getirir.
  getEmployeeById: async (employeeId: string): Promise<EmployeeResponseDto> => {
    try {
      const response = await axiosInstance.get<EmployeeResponseDto>(`/v1/employees/${employeeId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching employee with ID ${employeeId}:`, error);
      throw error;
    }
  },

  // Yeni bir çalışan kartı oluşturur.
  createEmployee: async (employee: EmployeeRequestDto): Promise<EmployeeResponseDto> => {
    try {
      const response = await axiosInstance.post<EmployeeResponseDto>('/v1/employees', employee);
      return response.data;
    } catch (error) {
      console.error('Error creating employee:', error);
      throw error;
    }
  },

  // Mevcut bir çalışan kartını günceller.
  updateEmployee: async (employeeId: string, employee: EmployeeRequestDto): Promise<EmployeeResponseDto> => {
    try {
      const response = await axiosInstance.put<EmployeeResponseDto>(`/v1/employees/${employeeId}`, employee);
      return response.data;
    } catch (error) {
      console.error(`Error updating employee with ID ${employeeId}:`, error);
      throw error;
    }
  },

  // Belirli bir çalışan kartını siler.
  deleteEmployee: async (employeeId: string): Promise<void> => {
    try {
      await axiosInstance.delete(`/v1/employees/${employeeId}`);
    } catch (error) {
      console.error(`Error deleting employee with ID ${employeeId}:`, error);
      throw error;
    }
  },
};






