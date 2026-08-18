import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, message, Descriptions, Modal, Tag, Input } from 'antd';
import { DollarCircleOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import { getMySalaries } from '../../services/salary';
import type { Salary } from '../../types';
import './index.less';

const MySalaryPage: React.FC = () => {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);
  const [salaryMonth, setSalaryMonth] = useState<string>(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    fetchMySalaries();
  }, [salaryMonth]);

  const fetchMySalaries = async () => {
    setLoading(true);
    try {
      const data = await getMySalaries(salaryMonth);
      setSalaries(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取薪资记录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record: Salary) => {
    setSelectedSalary(record);
    setDetailModalVisible(true);
  };

  const columns = [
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
      title: '加班小时',
      dataIndex: 'overtimeHours',
      key: 'overtimeHours',
      render: (hours: number) => `${hours?.toFixed(1) || '0.0'}小时`,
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
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div className="my-salary-page">
      <Card>
        <div className="page-header">
          <h2><DollarCircleOutlined /> 我的薪资</h2>
          <Space>
            <Input
              type="month"
              value={salaryMonth}
              onChange={(e) => setSalaryMonth(e.target.value)}
              style={{ width: 150 }}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchMySalaries}>
              刷新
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

export default MySalaryPage;
