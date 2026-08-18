import api from './api';

export interface OperationLog {
  id: number;
  username: string;
  operation: string;
  method: string;
  params: string;
  ip: string;
  location?: string;
  status: string;
  errorMsg?: string;
  executionTime: number;
  createTime: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// 分页查询操作日志
export const getLogs = async (page: number = 0, size: number = 20): Promise<PageResponse<OperationLog>> => {
  const response = await api.get('/api/logs', {
    params: { page, size },
  });
  return response.data;
};

// 搜索操作日志
export const searchLogs = async (
  params: {
    username?: string;
    operation?: string;
    status?: string;
    startTime?: string;
    endTime?: string;
    page?: number;
    size?: number;
  }
): Promise<PageResponse<OperationLog>> => {
  const response = await api.get('/api/logs/search', { params });
  return response.data;
};

// 获取日志详情
export const getLogById = async (id: number): Promise<OperationLog> => {
  const response = await api.get(`/api/logs/${id}`);
  return response.data;
};

// 删除日志
export const deleteLog = async (id: number): Promise<void> => {
  await api.delete(`/api/logs/${id}`);
};

// 批量删除日志
export const deleteLogs = async (ids: number[]): Promise<void> => {
  await api.delete('/api/logs/batch', { data: ids });
};

// 清空所有日志
export const clearLogs = async (): Promise<void> => {
  await api.delete('/api/logs/clear');
};
