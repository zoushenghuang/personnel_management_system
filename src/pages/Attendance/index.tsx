import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, TimePicker, Select, message, Space, Card, Row, Col, Statistic } from 'antd';
import { PlusOutlined, ReloadOutlined, ClockCircleOutlined, DownloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getAttendances, getAttendancesByDateRange, createAttendance, updateAttendance, deleteAttendance } from '../../services/attendance';
import { getEmployees } from '../../services/employee';
import { exportAttendance } from '../../services/export';
import type { Attendance, Employee } from '../../types';
import './index.less';

const AttendancePage: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<Attendance | null>(null);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('month'),
    dayjs().endOf('month'),
  ]);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchEmployees();
    fetchAttendances();
  }, [dateRange]);

  const fetchAttendances = async () => {
    setLoading(true);
    try {
      const data = await getAttendancesByDateRange(
        dateRange[0].format('YYYY-MM-DD'),
        dateRange[1].format('YYYY-MM-DD')
      );
      setAttendances(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取考勤记录失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const data = await getEmployees();
      setEmployees(data);
    } catch (error) {
      console.error('获取员工列表失败', error);
    }
  };

  const handleAdd = () => {
    setEditingAttendance(null);
    form.resetFields();
    form.setFieldsValue({
      attendanceDate: dayjs(),
      status: '正常',
    });
    setModalVisible(true);
  };

  const handleEdit = (record: Attendance) => {
    setEditingAttendance(record);
    form.setFieldsValue({
      ...record,
      attendanceDate: record.attendanceDate ? dayjs(record.attendanceDate) : null,
      checkInTime: record.checkInTime ? dayjs(record.checkInTime, 'HH:mm:ss') : null,
      checkOutTime: record.checkOutTime ? dayjs(record.checkOutTime, 'HH:mm:ss') : null,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAttendance(id);
      message.success('删除成功');
      fetchAttendances();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const attendanceData = {
        ...values,
        attendanceDate: values.attendanceDate.format('YYYY-MM-DD'),
        checkInTime: values.checkInTime ? values.checkInTime.format('HH:mm:ss') : null,
        checkOutTime: values.checkOutTime ? values.checkOutTime.format('HH:mm:ss') : null,
      };

      if (editingAttendance) {
        await updateAttendance(editingAttendance.id!, attendanceData);
        message.success('更新成功');
      } else {
        await createAttendance(attendanceData);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchAttendances();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    {
      title: '员工姓名',
      dataIndex: 'employeeName',
      key: 'employeeName',
    },
    {
      title: '工号',
      dataIndex: 'employeeNo',
      key: 'employeeNo',
    },
    {
      title: '考勤日期',
      dataIndex: 'attendanceDate',
      key: 'attendanceDate',
    },
    {
      title: '上班打卡',
      dataIndex: 'checkInTime',
      key: 'checkInTime',
      render: (text: string) => text || '-',
    },
    {
      title: '下班打卡',
      dataIndex: 'checkOutTime',
      key: 'checkOutTime',
      render: (text: string) => text || '-',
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
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: Attendance) => {
        let color = '#52c41a';
        if (status === '迟到') color = '#faad14';
        if (status === '早退') color = '#ff7a45';
        if (status === '旷工') color = '#ff4d4f';
        
        return (
          <span style={{ color }}>
            {status}
            {record.isLate && ` (迟到${record.lateMinutes}分钟)`}
            {record.isEarlyLeave && ` (早退${record.earlyLeaveMinutes}分钟)`}
          </span>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Attendance) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" size="small" danger onClick={() => handleDelete(record.id!)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 统计数据
  const totalRecords = attendances.length;
  const lateCount = attendances.filter(a => a.isLate).length;
  const earlyLeaveCount = attendances.filter(a => a.isEarlyLeave).length;
  const totalOvertime = attendances.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);

  return (
    <div className="attendance-page">
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="考勤记录数" value={totalRecords} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="迟到次数" value={lateCount} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="早退次数" value={earlyLeaveCount} valueStyle={{ color: '#ff7a45' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="总加班时长" value={totalOvertime.toFixed(1)} suffix="小时" valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
      </Row>

      <Card>
        <div className="page-header">
          <h2><ClockCircleOutlined /> 考勤管理</h2>
          <Space>
            <DatePicker.RangePicker
              value={dateRange}
              onChange={(dates) => dates && setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchAttendances}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增考勤
            </Button>
            <Button 
              icon={<DownloadOutlined />}
              onClick={async () => {
                try {
                  await exportAttendance(
                    dateRange[0].format('YYYY-MM-DD'),
                    dateRange[1].format('YYYY-MM-DD')
                  );
                  message.success('导出成功');
                } catch (error) {
                  message.error('导出失败');
                }
              }}
            >
              导出Excel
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

      <Modal
        title={editingAttendance ? '编辑考勤记录' : '新增考勤记录'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="employeeId"
            label="员工"
            rules={[{ required: true, message: '请选择员工' }]}
          >
            <Select
              placeholder="请选择员工"
              showSearch
              optionFilterProp="label"
              options={employees.map(e => ({
                label: `${e.name} (${e.empNo})`,
                value: e.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="attendanceDate"
            label="考勤日期"
            rules={[{ required: true, message: '请选择考勤日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="checkInTime" label="上班打卡时间">
            <TimePicker style={{ width: '100%' }} format="HH:mm:ss" />
          </Form.Item>

          <Form.Item name="checkOutTime" label="下班打卡时间">
            <TimePicker style={{ width: '100%' }} format="HH:mm:ss" />
          </Form.Item>

          <Form.Item name="checkInLocation" label="上班打卡地点">
            <Input placeholder="请输入上班打卡地点" />
          </Form.Item>

          <Form.Item name="checkOutLocation" label="下班打卡地点">
            <Input placeholder="请输入下班打卡地点" />
          </Form.Item>

          <Form.Item name="status" label="考勤状态" initialValue="正常">
            <Select>
              <Select.Option value="正常">正常</Select.Option>
              <Select.Option value="迟到">迟到</Select.Option>
              <Select.Option value="早退">早退</Select.Option>
              <Select.Option value="旷工">旷工</Select.Option>
              <Select.Option value="请假">请假</Select.Option>
              <Select.Option value="出差">出差</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AttendancePage;
