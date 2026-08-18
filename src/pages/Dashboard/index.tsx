import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Spin } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  ApartmentOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  BookOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import {
  getOverview,
  getEmployeeStats,
  getAttendanceTrend,
  getSalaryStats,
  getDepartmentDistribution,
  type OverviewData,
  type EmployeeStats,
  type AttendanceTrend,
  type SalaryStats,
  type DepartmentDistribution,
} from '../../services/dashboard';
import './index.less';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [employeeStats, setEmployeeStats] = useState<EmployeeStats | null>(null);
  const [attendanceTrend, setAttendanceTrend] = useState<AttendanceTrend | null>(null);
  const [salaryStats, setSalaryStats] = useState<SalaryStats | null>(null);
  const [deptDistribution, setDeptDistribution] = useState<DepartmentDistribution | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [overviewData, empStats, attTrend, salStats, deptDist] = await Promise.all([
        getOverview(),
        getEmployeeStats(),
        getAttendanceTrend(7),
        getSalaryStats(6),
        getDepartmentDistribution(),
      ]);

      setOverview(overviewData);
      setEmployeeStats(empStats);
      setAttendanceTrend(attTrend);
      setSalaryStats(salStats);
      setDeptDistribution(deptDist);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 员工状态分布饼图配置
  const getEmployeeStatusChartOption = () => {
    if (!employeeStats) return {};

    const data = Object.entries(employeeStats.statusStats).map(([name, value]) => ({
      name,
      value,
    }));

    return {
      title: {
        text: '员工状态分布',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    };
  };

  // 考勤趋势折线图配置
  const getAttendanceTrendChartOption = () => {
    if (!attendanceTrend) return {};

    const dates = attendanceTrend.trend.map((item) => item.date);
    const counts = attendanceTrend.trend.map((item) => item.count);
    const lateCounts = attendanceTrend.trend.map((item) => item.lateCount);

    return {
      title: {
        text: '近7天考勤趋势',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['出勤人数', '迟到人数'],
        top: 30,
      },
      xAxis: {
        type: 'category',
        data: dates,
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '出勤人数',
          type: 'line',
          data: counts,
          smooth: true,
        },
        {
          name: '迟到人数',
          type: 'line',
          data: lateCounts,
          smooth: true,
        },
      ],
    };
  };

  // 薪资趋势柱状图配置
  const getSalaryTrendChartOption = () => {
    if (!salaryStats) return {};

    const months = salaryStats.monthlyStats.map((item) => item.month);
    const totalSalaries = salaryStats.monthlyStats.map((item) => item.totalSalary);
    const avgSalaries = salaryStats.monthlyStats.map((item) => item.avgSalary);

    return {
      title: {
        text: '近6个月薪资统计',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        data: ['薪资总额', '人均薪资'],
        top: 30,
      },
      xAxis: {
        type: 'category',
        data: months,
      },
      yAxis: [
        {
          type: 'value',
          name: '薪资总额',
          position: 'left',
        },
        {
          type: 'value',
          name: '人均薪资',
          position: 'right',
        },
      ],
      series: [
        {
          name: '薪资总额',
          type: 'bar',
          data: totalSalaries,
          yAxisIndex: 0,
        },
        {
          name: '人均薪资',
          type: 'line',
          data: avgSalaries,
          yAxisIndex: 1,
        },
      ],
    };
  };

  // 部门人员分布柱状图配置
  const getDepartmentChartOption = () => {
    if (!deptDistribution) return {};

    const deptNames = deptDistribution.distribution.map((item) => item.deptName);
    const counts = deptDistribution.distribution.map((item) => item.count);

    return {
      title: {
        text: '部门人员分布',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      xAxis: {
        type: 'category',
        data: deptNames,
        axisLabel: {
          rotate: 30,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          type: 'bar',
          data: counts,
          itemStyle: {
            color: '#667eea',
          },
        },
      ],
    };
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">数据概览</h2>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="stats-cards">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="员工总数"
              value={overview?.totalEmployees}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="在职员工"
              value={overview?.activeEmployees}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="部门数量"
              value={overview?.totalDepartments}
              prefix={<ApartmentOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日出勤"
              value={overview?.todayAttendanceCount}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="本月薪资总额"
              value={overview?.monthTotalSalary}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="培训项目"
              value={overview?.totalTrainings}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#13c2c2' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} className="charts-section">
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={getEmployeeStatusChartOption()} style={{ height: '350px' }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={getDepartmentChartOption()} style={{ height: '350px' }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={getAttendanceTrendChartOption()} style={{ height: '350px' }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={getSalaryTrendChartOption()} style={{ height: '350px' }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
