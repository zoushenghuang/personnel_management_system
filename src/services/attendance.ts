import api from './api';
import type { Attendance } from '../types';

// 获取所有考勤记录
export const getAttendances = async (): Promise<Attendance[]> => {
  const response = await api.get('/api/attendances');
  return response.data;
};

// 根据ID获取考勤记录
export const getAttendanceById = async (id: number): Promise<Attendance> => {
  const response = await api.get(`/api/attendances/${id}`);
  return response.data;
};

// 根据员工ID和日期范围查询考勤
export const getAttendancesByEmployeeAndDateRange = async (
  employeeId: number,
  startDate: string,
  endDate: string
): Promise<Attendance[]> => {
  const response = await api.get(`/api/attendances/employee/${employeeId}`, {
    params: { startDate, endDate },
  });
  return response.data;
};

// 根据日期范围查询考勤
export const getAttendancesByDateRange = async (
  startDate: string,
  endDate: string
): Promise<Attendance[]> => {
  const response = await api.get('/api/attendances/date-range', {
    params: { startDate, endDate },
  });
  return response.data;
};

// 打卡
export const checkIn = async (
  employeeId: number,
  checkTime: string,
  location?: string
): Promise<Attendance> => {
  const response = await api.post('/api/attendances/check-in', null, {
    params: { employeeId, checkTime, location },
  });
  return response.data;
};

// 创建考勤记录
export const createAttendance = async (attendance: Partial<Attendance>): Promise<Attendance> => {
  const response = await api.post('/api/attendances', attendance);
  return response.data;
};

// 更新考勤记录
export const updateAttendance = async (id: number, attendance: Partial<Attendance>): Promise<Attendance> => {
  const response = await api.put(`/api/attendances/${id}`, attendance);
  return response.data;
};

// 删除考勤记录
export const deleteAttendance = async (id: number): Promise<void> => {
  await api.delete(`/api/attendances/${id}`);
};

// 月度考勤统计
export const getMonthlyStatistics = async (employeeId: number, month: string): Promise<any> => {
  const response = await api.get('/api/attendances/statistics/monthly', {
    params: { employeeId, month },
  });
  return response.data;
};

// 获取当前用户的考勤记录（按月份）
export const getMyAttendance = async (month: string): Promise<Attendance[]> => {
  const response = await api.get('/api/attendances/my', {
    params: { month },
  });
  return response.data;
};

// 当前用户打卡
export const clockIn = async (location?: string): Promise<Attendance> => {
  const response = await api.post('/api/attendances/clock-in', null, {
    params: { location },
  });
  return response.data;
};
