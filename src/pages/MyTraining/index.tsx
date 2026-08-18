import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, message, Tag, Descriptions, Modal, Empty } from 'antd';
import { ReadOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import { getMyTrainings } from '../../services/training';
import dayjs from 'dayjs';
import './index.less';

interface EmployeeTrainingRecord {
  id: number;
  employeeId: number;
  trainingId: number;
  status: string;
  score?: number;
  result?: string;
  feedback?: string;
  employeeName?: string;
  employeeNo?: string;
  trainingTitle?: string;
  createTime?: string;
  updateTime?: string;
}

const MyTrainingPage: React.FC = () => {
  const [trainings, setTrainings] = useState<EmployeeTrainingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<EmployeeTrainingRecord | null>(null);

  useEffect(() => {
    fetchMyTrainings();
  }, []);

  const fetchMyTrainings = async () => {
    setLoading(true);
    try {
      const data = await getMyTrainings();
      setTrainings(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取培训记录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record: EmployeeTrainingRecord) => {
    setSelectedTraining(record);
    setDetailModalVisible(true);
  };

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { text: string; color: string }> = {
      'REGISTERED': { text: '已报名', color: 'blue' },
      'ATTENDED': { text: '已参加', color: 'processing' },
      'ABSENT': { text: '缺席', color: 'warning' },
      'COMPLETED': { text: '已完成', color: 'success' },
    };
    const config = statusMap[status] || { text: status, color: 'default' };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '培训名称',
      dataIndex: 'trainingTitle',
      key: 'trainingTitle',
    },
    {
      title: '报名时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '培训状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '成绩',
      dataIndex: 'score',
      key: 'score',
      render: (score: number) => score ? `${score}分` : '-',
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (result: string) => {
        if (!result) return '-';
        return result === 'PASS' ? <Tag color="success">通过</Tag> : <Tag color="error">未通过</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: EmployeeTrainingRecord) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div className="my-training-page">
      <Card>
        <div className="page-header">
          <h2><ReadOutlined /> 我的培训</h2>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchMyTrainings}>
              刷新
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={trainings}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: <Empty description="暂无培训记录" />,
          }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      {/* 培训详情模态框 */}
      <Modal
        title="培训详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {selectedTraining && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="培训名称" span={2}>{selectedTraining.trainingTitle}</Descriptions.Item>
            <Descriptions.Item label="报名状态" span={2}>
              {getStatusTag(selectedTraining.status)}
            </Descriptions.Item>
            <Descriptions.Item label="报名时间" span={2}>
              {selectedTraining.createTime ? dayjs(selectedTraining.createTime).format('YYYY-MM-DD HH:mm:ss') : '-'}
            </Descriptions.Item>
            {selectedTraining.score && (
              <Descriptions.Item label="成绩" span={2}>{selectedTraining.score}分</Descriptions.Item>
            )}
            {selectedTraining.result && (
              <Descriptions.Item label="结果" span={2}>
                {selectedTraining.result === 'PASS' ? <Tag color="success">通过</Tag> : <Tag color="error">未通过</Tag>}
              </Descriptions.Item>
            )}
            {selectedTraining.feedback && (
              <Descriptions.Item label="反馈" span={2}>{selectedTraining.feedback}</Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default MyTrainingPage;
