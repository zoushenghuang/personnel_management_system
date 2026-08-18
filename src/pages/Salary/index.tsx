import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Card, Tag, Descriptions, Row, Col, Statistic } from 'antd';
import { PlusOutlined, ReloadOutlined, DollarCircleOutlined, EyeOutlined, CheckOutlined, SendOutlined, DownloadOutlined } from '@ant-design/icons';
import { getSalariesByMonth, generateMonthlySalary, confirmSalary, paySalary, deleteSalary } from '../../services/salary';
import { getEmployees } from '../../services/employee';
import { exportSalary } from '../../services/export';
import type { Salary, Employee } from '../../types';
import './index.less';

const SalaryPage: React.FC = () => {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [generateModalVisible, setGenerateModalVisible] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);
  const [salaryMonth, setSalaryMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [form] = Form.useForm();

  useEffect(() => {
    fetchEmployees();
    fetchSalaries();
  }, [salaryMonth]);

  const fetchSalaries = async () => {
    setLoading(true);
    try {
      const data = await getSalariesByMonth(salaryMonth);
      setSalaries(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取薪资记录失败');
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

  const handleGenerate = () => {
    form.resetFields();
    form.setFieldsValue({ salaryMonth });
    setGenerateModalVisible(true);
  };

  const handleGenerateSubmit = async () => {
    try {
      const values = await form.validateFields();
      await generateMonthlySalary(values.employeeId, values.salaryMonth);
      message.success('薪资生成成功');
      setGenerateModalVisible(false);
      form.resetFields();
      fetchSalaries();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(error.response?.data?.message || '生成失败');
    }
  };

  const handleViewDetail = (record: Salary) => {
    setSelectedSalary(record);
    setDetailModalVisible(true);
  };

  const handleConfirm = async (id: number) => {
    try {
      await confirmSalary(id);
      message.success('薪资确认成功');
      fetchSalaries();
    } catch (error: any) {
      message.error(error.response?.data?.message || '确认失败');
    }
  };

  const handlePay = async (id: number) => {
    try {
      await paySalary(id);
      message.success('薪资发放成功');
      fetchSalaries();
    } catch (error: any) {
      message.error(error.response?.data?.message || '发放失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteSalary(id);
      message.success('删除成功');
      fetchSalaries();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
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
      title: '薪资月份',
      dataIndex: 'salaryMonth',
      key: 'salaryMonth',
    },
    {
      title: '应发工资',
      dataIndex: 'grossSalary',
      key: 'grossSalary',
      render: (amount: number) => `¥${amount?.toFixed(2) || '0.00'}`,
    },
    {
      title: '实发工资',
      dataIndex: 'netSalary',
      key: 'netSalary',
      render: (amount: number) => (
        <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
          ¥{amount?.toFixed(2) || '0.00'}
        </span>
      ),
    },
    {
      title: '出勤天数',
      dataIndex: 'attendanceDays',
      key: 'attendanceDays',
      render: (days: number) => `${days || 0}天`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        if (status === '已确认') color = 'processing';
        if (status === '已发放') color = 'success';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Salary) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === '草稿' && (
            <>
              <Button type="link" size="small" icon={<CheckOutlined />} onClick={() => handleConfirm(record.id!)}>
                确认
              </Button>
              <Button type="link" size="small" danger onClick={() => handleDelete(record.id!)}>
                删除
              </Button>
            </>
          )}
          {record.status === '已确认' && (
            <Button type="link" size="small" icon={<SendOutlined />} onClick={() => handlePay(record.id!)}>
              发放
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // 统计数据
  const totalSalary = salaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);
  const avgSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;
  const paidCount = salaries.filter(s => s.status === '已发放').length;

  return (
    <div className="salary-page">
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="薪资记录数" value={salaries.length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="薪资总额" 
              value={totalSalary} 
              precision={2} 
              prefix="¥" 
              valueStyle={{ color: '#3f8600' }} 
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="人均薪资" 
              value={avgSalary} 
              precision={2} 
              prefix="¥" 
              valueStyle={{ color: '#1890ff' }} 
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="已发放" value={paidCount} suffix={`/ ${salaries.length}`} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
      </Row>

      <Card>
        <div className="page-header">
          <h2><DollarCircleOutlined /> 薪资管理</h2>
          <Space>
            <Input
              type="month"
              value={salaryMonth}
              onChange={(e) => setSalaryMonth(e.target.value)}
              style={{ width: 150 }}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchSalaries}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleGenerate}>
              生成薪资
            </Button>
            <Button 
              icon={<DownloadOutlined />}
              onClick={async () => {
                try {
                  await exportSalary(salaryMonth);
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
          dataSource={salaries}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      {/* 生成薪资模态框 */}
      <Modal
        title="生成月度薪资"
        open={generateModalVisible}
        onOk={handleGenerateSubmit}
        onCancel={() => {
          setGenerateModalVisible(false);
          form.resetFields();
        }}
        okText="生成"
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
            name="salaryMonth"
            label="薪资月份"
            rules={[{ required: true, message: '请选择薪资月份' }]}
          >
            <Input type="month" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 薪资详情模态框 */}
      <Modal
        title="薪资详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {selectedSalary && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="员工姓名">{selectedSalary.employeeName}</Descriptions.Item>
            <Descriptions.Item label="工号">{selectedSalary.employeeNo}</Descriptions.Item>
            <Descriptions.Item label="薪资月份" span={2}>{selectedSalary.salaryMonth}</Descriptions.Item>
            
            <Descriptions.Item label="基本工资" span={2}>
              ¥{selectedSalary.baseSalary?.toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="绩效工资">¥{selectedSalary.performanceSalary?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="加班费">¥{selectedSalary.overtimePay?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="餐补">¥{selectedSalary.mealAllowance?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="交通补贴">¥{selectedSalary.transportAllowance?.toFixed(2)}</Descriptions.Item>
            
            <Descriptions.Item label="社保">¥{selectedSalary.socialSecurity?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="公积金">¥{selectedSalary.housingFund?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="个税">¥{selectedSalary.personalTax?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="迟到扣款">¥{selectedSalary.lateDeduction?.toFixed(2)}</Descriptions.Item>
            
            <Descriptions.Item label="应发工资" span={2}>
              <span style={{ fontSize: 16, fontWeight: 'bold' }}>
                ¥{selectedSalary.grossSalary?.toFixed(2)}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="实发工资" span={2}>
              <span style={{ fontSize: 18, fontWeight: 'bold', color: '#52c41a' }}>
                ¥{selectedSalary.netSalary?.toFixed(2)}
              </span>
            </Descriptions.Item>
            
            <Descriptions.Item label="出勤天数">{selectedSalary.attendanceDays}天</Descriptions.Item>
            <Descriptions.Item label="加班小时">{selectedSalary.overtimeHours?.toFixed(1)}小时</Descriptions.Item>
            <Descriptions.Item label="状态" span={2}>
              <Tag color={selectedSalary.status === '已发放' ? 'success' : 'processing'}>
                {selectedSalary.status}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default SalaryPage;
