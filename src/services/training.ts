import api from './api';
import type { Training } from '../types';

// 获取所有培训记录
export const getTrainings = async (): Promise<Training[]> => {
  const response = await api.get('/api/trainings');
  return response.data;
};

// 根据ID获取培训记录
export const getTrainingById = async (id: number): Promise<Training> => {
  const response = await api.get(`/api/trainings/${id}`);
  return response.data;
};

// 创建培训记录
export const createTraining = async (training: Partial<Training>): Promise<Training> => {
  const response = await api.post('/api/trainings', training);
  return response.data;
};

// 更新培训记录
export const updateTraining = async (id: number, training: Partial<Training>): Promise<Training> => {
  const response = await api.put(`/api/trainings/${id}`, training);
  return response.data;
};

// 删除培训记录
export const deleteTraining = async (id: number): Promise<void> => {
  await api.delete(`/api/trainings/${id}`);
};

// 获取当前用户的培训记录
export const getMyTrainings = async (): Promise<any[]> => {
  const response = await api.get('/api/trainings/my');
  return response.data;
};

// 获取培训的参与员工列表
export const getTrainingEmployees = async (trainingId: number): Promise<any[]> => {
  const response = await api.get(`/api/trainings/${trainingId}/employees`);
  return response.data;
};

// 为培训分配员工
export const assignEmployeesToTraining = async (trainingId: number, employeeIds: number[]): Promise<any[]> => {
  const response = await api.post(`/api/trainings/${trainingId}/assign-employees`, employeeIds);
  return response.data;
};
