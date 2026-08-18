import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, Select, message, Space, Card, Tag, Transfer } from 'antd';
import { PlusOutlined, ReloadOutlined, BookOutlined, EditOutlined, DeleteOutlined, UserAddOutlined } from '@ant-design/icons';
import { getTrainings, createTraining, updateTraining, deleteTraining, assignEmployeesToTraining, getTrainingEmployees } from '../../services/training';
import { getEmployees } from '../../services/employee';
import type { Training, Employee } from '../../types';
import dayjs from 'dayjs';
import './index.less';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

const TrainingPage: React.FC = () => {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);
  const [form] = Form.useForm();
  
  // 分配员工相关状态
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [currentTrainingId, setCurrentTrainingId] = useState<number | null>(null);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [targetKeys, setTargetKeys] = useState<string[]>([]);
  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => {
    fetchTrainings();
    fetchAllEmployees();
  }, []);

  const fetchAllEmployees = async () => {
    try {
      const data = await getEmployees();
      setAllEmployees(data);
    } catch (error: any) {
      console.error('获取员工列表失败', error);
    }
  };

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const data = await getTrainings();
      setTrainings(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取培训列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingTraining(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Training) => {
    setEditingTraining(record);
    form.setFieldsValue({
      ...record,
      trainingDate: record.startDate && record.endDate 
        ? [dayjs(record.startDate), dayjs(record.endDate)]
        : undefined,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteTraining(id);
      message.success('删除成功');
      fetchTrainings();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const trainingData = {
        ...values,
        startDate: values.trainingDate?.[0]?.format('YYYY-MM-DDTHH:mm:ss'),
        endDate: values.trainingDate?.[1]?.format('YYYY-MM-DDTHH:mm:ss'),
      };
      delete trainingData.trainingDate;

      if (editingTraining) {
        await updateTraining(editingTraining.id, trainingData);
        message.success('更新成功');
      } else {
        await createTraining(trainingData);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchTrainings();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  // 打开分配员工对话框
  const handleAssignEmployees = async (trainingId: number) => {
    setCurrentTrainingId(trainingId);
    setAssignLoading(true);
    try {
      // 获取已分配的员工
      const assignedEmployees = await getTrainingEmployees(trainingId);
      const assignedIds = assignedEmployees.map((item: any) => String(item.employeeId));
      setTargetKeys(assignedIds);
      setAssignModalVisible(true);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取已分配员工失败');
    } finally {
      setAssignLoading(false);
    }
  };

  // 提交分配员工
  const handleAssignSubmit = async () => {
    if (!currentTrainingId) return;
    
    setAssignLoading(true);
    try {
      const employeeIds = targetKeys.map(key => Number(key));
      await assignEmployeesToTraining(currentTrainingId, employeeIds);
      message.success('分配成功');
      setAssignModalVisible(false);
      fetchTrainings();
    } catch (error: any) {
      message.error(error.response?.data?.message || '分配失败');
    } finally {
      setAssignLoading(false);
    }
  };

  const columns = [
    {
      title: '培训名称',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '培训内容',
      dataIndex: 'content',
      key: 'content',
      render: (text: string) => text ? (text.length > 30 ? text.substring(0, 30) + '...' : text) : '-',
    },
    {
      title: '培训时间',
      key: 'trainingDate',
      render: (_: any, record: Training) => {
        const start = record.startDate ? dayjs(record.startDate).format('YYYY-MM-DD') : '';
        const end = record.endDate ? dayjs(record.endDate).format('YYYY-MM-DD') : '';
        return `${start} ~ ${end}`;
      },
    },
    {
      title: '培训地点',
      width: 90,
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '讲师',
      dataIndex: 'trainer',
      key: 'trainer',
      render: (text: string) => text || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        if (status === 'ONGOING') color = 'processing';
        if (status === 'COMPLETED') color = 'success';
        if (status === 'CANCELLED') color = 'error';
        const statusMap: Record<string, string> = {
          'PLANNED': '计划中',
          'ONGOING': '进行中',
          'COMPLETED': '已完成',
          'CANCELLED': '已取消',
        };
        return <Tag color={color}>{statusMap[status] || status}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Training) => (
        <Space>
          <Button type="link" size="small" icon={<UserAddOutlined />} onClick={() => handleAssignEmployees(record.id)}>
            分配员工
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="training-page">
      <Card>
        <div className="page-header">
          <h2><BookOutlined /> 培训管理</h2>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchTrainings}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增培训
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={trainings}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingTraining ? '编辑培训' : '新增培训'}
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
            name="title"
            label="培训名称"
            rules={[{ required: true, message: '请输入培训名称' }]}
          >
            <Input placeholder="请输入培训名称" />
          </Form.Item>

          <Form.Item
            name="content"
            label="培训内容"
          >
            <TextArea rows={3} placeholder="请输入培训内容" />
          </Form.Item>

          <Form.Item
            name="trainingDate"
            label="培训时间"
            rules={[{ required: true, message: '请选择培训时间' }]}
          >
            <RangePicker showTime style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="location"
            label="培训地点"
            rules={[{ required: true, message: '请输入培训地点' }]}
          >
            <Input placeholder="请输入培训地点" />
          </Form.Item>

          <Form.Item name="trainer" label="讲师">
            <Input placeholder="请输入讲师姓名" />
          </Form.Item>

          <Form.Item name="maxParticipants" label="最大参与人数">
            <Input type="number" placeholder="请输入最大参与人数" />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            initialValue="PLANNED"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="PLANNED">计划中</Select.Option>
              <Select.Option value="ONGOING">进行中</Select.Option>
              <Select.Option value="COMPLETED">已完成</Select.Option>
              <Select.Option value="CANCELLED">已取消</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 分配员工对话框 */}
      <Modal
        title="分配培训员工"
        open={assignModalVisible}
        onOk={handleAssignSubmit}
        onCancel={() => setAssignModalVisible(false)}
        width={700}
        okText="确定"
        cancelText="取消"
        confirmLoading={assignLoading}
      >
        <Transfer
          dataSource={allEmployees.map(emp => ({
            key: String(emp.id),
            title: `${emp.name} (${emp.empNo})`,
            description: emp.deptName || '',
          }))}
          titles={['未分配员工', '已分配员工']}
          targetKeys={targetKeys}
          onChange={setTargetKeys}
          render={item => item.title}
          showSearch
          filterOption={(inputValue, item) =>
            item.title.toLowerCase().indexOf(inputValue.toLowerCase()) !== -1
          }
          listStyle={{
            width: 300,
            height: 400,
          }}
        />
      </Modal>
    </div>
  );
};

export default TrainingPage;
