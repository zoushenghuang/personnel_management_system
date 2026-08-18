import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, message, Row, Col, Statistic, Tag, Input } from 'antd';
import { ScheduleOutlined, ReloadOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { getMyAttendance, clockIn } from '../../services/attendance';
import type { Attendance } from '../../types';
import './index.less';

const MyAttendancePage: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [clockLoading, setClockLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [currentTime, setCurrentTime] = useState<string>(new Date().toLocaleTimeString('zh-CN'));

  useEffect(() => {
    fetchMyAttendance();
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('zh-CN'));
    }, 1000);
    return () => clearInterval(timer);
  }, [currentMonth]);

  const fetchMyAttendance = async () => {
    setLoading(true);
    try {
      const data = await getMyAttendance(currentMonth);
      setAttendances(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取考勤记录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    setClockLoading(true);
    try {
      await clockIn('办公室');
      message.success('打卡成功');
      // 打卡成功后立即刷新考勤记录
      await fetchMyAttendance();
    } catch (error: any) {
      message.error(error.response?.data?.message || '打卡失败');
    } finally {
      setClockLoading(false);
    }
  };

  const columns = [
    {
      title: '日期',
      dataIndex: 'attendanceDate',
      key: 'attendanceDate',
    },
    {
      title: '上班打卡',
      dataIndex: 'checkInTime',
      key: 'checkInTime',
      render: (time: string) => time || '-',
    },
    {
      title: '下班打卡',
      dataIndex: 'checkOutTime',
      key: 'checkOutTime',
      render: (time: string) => time || '-',
    },
    {
      title: '工作时长',
      dataIndex: 'workHours',
      key: 'workHours',
      render: (hours: number) => hours ? `${hours.toFixed(1)}小时` : '-',
    },
    {
      title: '加班时长',
      dataIndex: 'overtimeHours',
      key: 'overtimeHours',
      render: (hours: number) => hours ? `${hours.toFixed(1)}小时` : '-',
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: Attendance) => (
        <Space>
          {record.isLate && <Tag color="warning">迟到</Tag>}
          {record.isEarlyLeave && <Tag color="warning">早退</Tag>}
          {!record.isLate && !record.isEarlyLeave && record.checkInTime && <Tag color="success">正常</Tag>}
          {!record.checkInTime && <Tag color="default">未打卡</Tag>}
        </Space>
      ),
    },
  ];

  // 统计数据
  const totalDays = attendances.length;
  const lateDays = attendances.filter(a => a.isLate).length;
  const earlyLeaveDays = attendances.filter(a => a.isEarlyLeave).length;
  const totalOvertimeHours = attendances.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);

  return (
    <div className="my-attendance-page">
      <Card className="clock-card" style={{ marginBottom: 24 }}>
        <div className="clock-time">{currentTime}</div>
        <div className="clock-date">{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
        <Button 
          type="primary" 
          size="large" 
          icon={<ClockCircleOutlined />} 
          onClick={handleClockIn}
          loading={clockLoading}
        >
          立即打卡
        </Button>
      </Card>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="出勤天数" value={totalDays} suffix="天" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="迟到次数" value={lateDays} suffix="次" valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="早退次数" value={earlyLeaveDays} suffix="次" valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="加班时长" value={totalOvertimeHours.toFixed(1)} suffix="小时" valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
      </Row>

      <Card>
        <div className="page-header">
          <h2><ScheduleOutlined /> 我的考勤记录</h2>
          <Space>
            <Input
              type="month"
              value={currentMonth}
              onChange={(e) => setCurrentMonth(e.target.value)}
              style={{ width: 150 }}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchMyAttendance}>
              刷新
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={attendances}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>
    </div>
  );
};

export default MyAttendancePage;
