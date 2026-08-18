import api from './api';
import type { Position } from '../types';

// 获取所有岗位
export const getPositions = async (): Promise<Position[]> => {
  const response = await api.get('/api/positions');
  return response.data;
};

// 根据ID获取岗位
export const getPositionById = async (id: number): Promise<Position> => {
  const response = await api.get(`/api/positions/${id}`);
  return response.data;
};

// 根据部门获取岗位
export const getPositionsByDepartment = async (deptId: number): Promise<Position[]> => {
  const response = await api.get(`/api/positions/department/${deptId}`);
  return response.data;
};

// 创建岗位
export const createPosition = async (position: Partial<Position>): Promise<Position> => {
  const response = await api.post('/api/positions', position);
  return response.data;
};

// 更新岗位
export const updatePosition = async (id: number, position: Partial<Position>): Promise<Position> => {
  const response = await api.put(`/api/positions/${id}`, position);
  return response.data;
};

// 删除岗位
export const deletePosition = async (id: number): Promise<void> => {
  await api.delete(`/api/positions/${id}`);
};
