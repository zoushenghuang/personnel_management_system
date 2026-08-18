import api from './api';
import type { Employee } from '../types';

// 获取所有员工
export const getEmployees = async (): Promise<Employee[]> => {
  const response = await api.get('/api/employees');
  return response.data;
};

// 根据ID获取员工
export const getEmployeeById = async (id: number): Promise<Employee> => {
  const response = await api.get(`/api/employees/${id}`);
  return response.data;
};

// 搜索员工
export const searchEmployees = async (params: { name?: string; deptId?: number; status?: number }): Promise<Employee[]> => {
  const response = await api.get('/api/employees/search', { params });
  return response.data;
};

// 根据部门获取员工
export const getEmployeesByDepartment = async (deptId: number): Promise<Employee[]> => {
  const response = await api.get(`/api/employees/department/${deptId}`);
  return response.data;
};

// 创建员工
export const createEmployee = async (employee: Partial<Employee>): Promise<Employee> => {
  const response = await api.post('/api/employees', employee);
  return response.data;
};

// 更新员工
export const updateEmployee = async (id: number, employee: Partial<Employee>): Promise<Employee> => {
  const response = await api.put(`/api/employees/${id}`, employee);
  return response.data;
};

// 删除员工
export const deleteEmployee = async (id: number): Promise<void> => {
  await api.delete(`/api/employees/${id}`);
};

// 保留旧的 employeeApi 以兼容现有代码
export const employeeApi = {
  getAllEmployees: async () => {
    const data = await getEmployees();
    return { data: { data } };
  },
  searchEmployees: async (params: any) => {
    const data = await searchEmployees(params);
    return { data: { data } };
  },
  createEmployee: async (employee: any) => {
    const data = await createEmployee(employee);
    return { data: { data } };
  },
  updateEmployee: async (id: number, employee: any) => {
    const data = await updateEmployee(id, employee);
    return { data: { data } };
  },
  deleteEmployee: async (id: number) => {
    await deleteEmployee(id);
    return { data: { data: null } };
  },
};
