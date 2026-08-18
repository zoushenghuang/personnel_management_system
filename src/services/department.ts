import api from './api';
import type { Department } from '../types';

// 获取所有部门
export const getDepartments = async (): Promise<Department[]> => {
  const response = await api.get('/api/departments');
  return response.data;
};

// 获取部门树
export const getDepartmentTree = async () => {
  const response = await api.get('/api/departments/tree');
  return response.data;
};

// 根据ID获取部门
export const getDepartmentById = async (id: number): Promise<Department> => {
  const response = await api.get(`/api/departments/${id}`);
  return response.data;
};

// 创建部门
export const createDepartment = async (department: Partial<Department>): Promise<Department> => {
  const response = await api.post('/api/departments', department);
  return response.data;
};

// 更新部门
export const updateDepartment = async (id: number, department: Partial<Department>): Promise<Department> => {
  const response = await api.put(`/api/departments/${id}`, department);
  return response.data;
};

// 删除部门
export const deleteDepartment = async (id: number): Promise<void> => {
  await api.delete(`/api/departments/${id}`);
};
