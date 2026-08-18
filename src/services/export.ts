import api from './api';

/**
 * 下载文件的通用方法
 */
const downloadFile = (data: Blob, filename: string) => {
  const url = window.URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * 导出员工信息
 */
export const exportEmployees = async () => {
  const response = await api.get('/api/export/employees', {
    responseType: 'blob',
  });
  
  const filename = `员工信息_${new Date().toISOString().split('T')[0]}.xlsx`;
  downloadFile(response.data, filename);
};

/**
 * 导出考勤报表
 */
export const exportAttendance = async (startDate: string, endDate: string) => {
  const response = await api.get('/api/export/attendance', {
    params: { startDate, endDate },
    responseType: 'blob',
  });
  
  const filename = `考勤报表_${startDate}_${endDate}.xlsx`;
  downloadFile(response.data, filename);
};

/**
 * 导出薪资报表
 */
export const exportSalary = async (salaryMonth: string) => {
  const response = await api.get('/api/export/salary', {
    params: { salaryMonth },
    responseType: 'blob',
  });
  
  const filename = `薪资报表_${salaryMonth}.xlsx`;
  downloadFile(response.data, filename);
};
