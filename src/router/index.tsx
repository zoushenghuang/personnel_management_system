import React from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { message } from 'antd';
import LoginPage from '../pages/Login';
import MainLayout from '../components/Layout/MainLayout';
import AgentPage from '../pages/Agent';
import DashboardPage from '../pages/Dashboard';
import UserManagePage from '../pages/UserManage';
import EmployeePage from '../pages/Employee';
import DepartmentPage from '../pages/Department';
import PositionPage from '../pages/Position';
import AttendancePage from '../pages/Attendance';
import SalaryPage from '../pages/Salary';
import TrainingPage from '../pages/Training';
import OperationLogPage from '../pages/OperationLog';
import MyInfoPage from '../pages/MyInfo';
import MyAttendancePage from '../pages/MyAttendance';
import MySalaryPage from '../pages/MySalary';
import MyTrainingPage from '../pages/MyTraining';

// 认证保护组件
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// 管理员权限保护组件
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== 'ADMIN') {
    message.error('您没有权限访问此页面');
    return <Navigate to="/my-info" replace />;
  }
  
  return <>{children}</>;
};

// 默认重定向组件（根据角色跳转到不同页面）
const DefaultRedirect: React.FC = () => {
  const { user } = useAuthStore();
  
  // 管理员跳转到数据概览，普通员工跳转到我的信息
  if (user?.role === 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  } else {
    return <Navigate to="/my-info" replace />;
  }
};

// 路由配置
export const routes: RouteObject[] = [
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DefaultRedirect />,
      },
      // 数据概览（仅管理员可访问）
      {
        path: 'dashboard',
        element: (
          <AdminRoute>
            <DashboardPage />
          </AdminRoute>
        ),
      },
      {
        path: 'agent',
        element: <AdminRoute><AgentPage /></AdminRoute>,
      },
      // 管理员路由
      {
        path: 'employees',
        element: (
          <AdminRoute>
            <EmployeePage />
          </AdminRoute>
        ),
      },
      {
        path: 'departments',
        element: (
          <AdminRoute>
            <DepartmentPage />
          </AdminRoute>
        ),
      },
      {
        path: 'positions',
        element: (
          <AdminRoute>
            <PositionPage />
          </AdminRoute>
        ),
      },
      {
        path: 'attendances',
        element: (
          <AdminRoute>
            <AttendancePage />
          </AdminRoute>
        ),
      },
      {
        path: 'salaries',
        element: (
          <AdminRoute>
            <SalaryPage />
          </AdminRoute>
        ),
      },
      {
        path: 'trainings',
        element: (
          <AdminRoute>
            <TrainingPage />
          </AdminRoute>
        ),
      },
      {
        path: 'users',
        element: (
          <AdminRoute>
            <UserManagePage />
          </AdminRoute>
        ),
      },
      {
        path: 'logs',
        element: (
          <AdminRoute>
            <OperationLogPage />
          </AdminRoute>
        ),
      },
      // 个人中心路由（所有用户都可访问）
      {
        path: 'my-info',
        element: <MyInfoPage />,
      },
      {
        path: 'my-attendance',
        element: <MyAttendancePage />,
      },
      {
        path: 'my-salary',
        element: <MySalaryPage />,
      },
      {
        path: 'my-training',
        element: <MyTrainingPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
];

