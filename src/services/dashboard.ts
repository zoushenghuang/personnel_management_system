import api from './api';

export interface OverviewData {
  totalEmployees: number;
  activeEmployees: number;
  totalDepartments: number;
  monthAttendanceCount: number;
  todayAttendanceCount: number;
  monthTotalSalary: number;
  totalTrainings: number;
}

export interface EmployeeStats {
  statusStats: Record<string, number>;
  genderStats: Record<string, number>;
  total: number;
}

export interface AttendanceTrend {
  trend: Array<{
    date: string;
    count: number;
    lateCount: number;
  }>;
  totalCount: number;
  totalLate: number;
}

export interface SalaryStats {
  monthlyStats: Array<{
    month: string;
    totalSalary: number;
    avgSalary: number;
    count: number;
  }>;
}

export interface DepartmentDistribution {
  distribution: Array<{
    deptName: string;
    count: number;
  }>;
}

// 获取总体概览数据
export const getOverview = async (): Promise<OverviewData> => {
  const response = await api.get('/api/dashboard/overview');
  return response.data;
};

// 获取员工统计数据
export const getEmployeeStats = async (): Promise<EmployeeStats> => {
  const response = await api.get('/api/dashboard/employee-stats');
  return response.data;
};

// 获取考勤趋势数据
export const getAttendanceTrend = async (days: number = 7): Promise<AttendanceTrend> => {
  const response = await api.get('/api/dashboard/attendance-trend', {
    params: { days },
  });
  return response.data;
};

// 获取薪资统计数据
export const getSalaryStats = async (months: number = 6): Promise<SalaryStats> => {
  const response = await api.get('/api/dashboard/salary-stats', {
    params: { months },
  });
  return response.data;
};

// 获取部门人员分布
export const getDepartmentDistribution = async (): Promise<DepartmentDistribution> => {
  const response = await api.get('/api/dashboard/department-distribution');
  return response.data;
};
