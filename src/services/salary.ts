import api from './api';
import type { Salary } from '../types';

// 获取所有薪资记录
export const getSalaries = async (): Promise<Salary[]> => {
  const response = await api.get('/api/salaries');
  return response.data;
};

// 根据ID获取薪资记录
export const getSalaryById = async (id: number): Promise<Salary> => {
  const response = await api.get(`/api/salaries/${id}`);
  return response.data;
};

// 根据员工ID获取薪资记录
export const getSalariesByEmployee = async (employeeId: number): Promise<Salary[]> => {
  const response = await api.get(`/api/salaries/employee/${employeeId}`);
  return response.data;
};

// 根据月份获取薪资记录
export const getSalariesByMonth = async (salaryMonth: string): Promise<Salary[]> => {
  const response = await api.get(`/api/salaries/month/${salaryMonth}`);
  return response.data;
};

// 根据月份和状态获取薪资记录
export const getSalariesByMonthAndStatus = async (
  salaryMonth: string,
  status: string
): Promise<Salary[]> => {
  const response = await api.get(`/api/salaries/month/${salaryMonth}/status/${status}`);
  return response.data;
};

// 自动生成月度薪资
export const generateMonthlySalary = async (
  employeeId: number,
  salaryMonth: string
): Promise<Salary> => {
  const response = await api.post('/api/salaries/generate', null, {
    params: { employeeId, salaryMonth },
  });
  return response.data;
};

// 创建薪资记录
export const createSalary = async (salary: Partial<Salary>): Promise<Salary> => {
  const response = await api.post('/api/salaries', salary);
  return response.data;
};

// 更新薪资记录
export const updateSalary = async (id: number, salary: Partial<Salary>): Promise<Salary> => {
  const response = await api.put(`/api/salaries/${id}`, salary);
  return response.data;
};

// 确认薪资
export const confirmSalary = async (id: number): Promise<Salary> => {
  const response = await api.put(`/api/salaries/${id}/confirm`);
  return response.data;
};

// 发放薪资
export const paySalary = async (id: number): Promise<Salary> => {
  const response = await api.put(`/api/salaries/${id}/pay`);
  return response.data;
};

// 删除薪资记录
export const deleteSalary = async (id: number): Promise<void> => {
  await api.delete(`/api/salaries/${id}`);
};

// 月度薪资统计
export const getMonthlyStatistics = async (salaryMonth: string): Promise<any> => {
  const response = await api.get('/api/salaries/statistics/monthly', {
    params: { salaryMonth },
  });
  return response.data;
};

// 获取当前用户的薪资记录（按月份）
export const getMySalaries = async (month: string): Promise<Salary[]> => {
  const response = await api.get('/api/salaries/my', {
    params: { month },
  });
  return response.data;
};
