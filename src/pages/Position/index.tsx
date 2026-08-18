import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { getPositions, createPosition, updatePosition, deletePosition } from '../../services/position';
import { getDepartments } from '../../services/department';
import type { Position, Department } from '../../types';
import './index.less';

const PositionPage: React.FC = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchPositions();
    fetchDepartments();
  }, []);

  const fetchPositions = async () => {
    setLoading(true);
    try {
      const data = await getPositions();
      setPositions(data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取岗位列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('获取部门列表失败', error);
    }
  };

  const handleAdd = () => {
    setEditingPosition(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Position) => {
    setEditingPosition(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deletePosition(id);
      message.success('删除成功');
      fetchPositions();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingPosition) {
        await updatePosition(editingPosition.id, values);
        message.success('更新成功');
      } else {
        await createPosition(values);
        message.success('创建成功');
      }
      
      setModalVisible(false);
      form.resetFields();
      fetchPositions();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    {
      title: '岗位名称',
      dataIndex: 'positionName',
      key: 'positionName',
    },
    {
      title: '岗位编码',
      dataIndex: 'positionCode',
      key: 'positionCode',
    },
    {
      title: '所属部门',
      dataIndex: 'deptId',
      key: 'deptId',
      render: (deptId: number) => {
        const dept = departments.find(d => d.id === deptId);
        return dept?.deptName || '-';
      },
    },
    {
      title: '岗位级别',
      dataIndex: 'level',
      key: 'level',
      render: (text: string) => text || '-',
    },
    {
      title: '排序',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <span style={{ color: status === 1 ? '#52c41a' : '#ff4d4f' }}>
          {status === 1 ? '启用' : '禁用'}
        </span>
      ),
    },
    {
      title: '岗位描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Position) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个岗位吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const departmentOptions = departments.map(d => ({
    label: d.deptName,
    value: d.id
  }));

  return (
    <div className="position-page">
      <Card>
        <div className="page-header">
          <h2>岗位管理</h2>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchPositions}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增岗位
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={positions}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingPosition ? '编辑岗位' : '新增岗位'}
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
            name="positionName"
            label="岗位名称"
            rules={[{ required: true, message: '请输入岗位名称' }]}
          >
            <Input placeholder="请输入岗位名称" />
          </Form.Item>

          <Form.Item
            name="positionCode"
            label="岗位编码"
            rules={[{ required: true, message: '请输入岗位编码' }]}
          >
            <Input placeholder="请输入岗位编码" />
          </Form.Item>

          <Form.Item name="deptId" label="所属部门">
            <Select
              placeholder="请选择所属部门"
              options={departmentOptions}
              showSearch
              optionFilterProp="label"
              allowClear
            />
          </Form.Item>

          <Form.Item name="level" label="岗位级别">
            <Input placeholder="请输入岗位级别，如：初级、中级、高级" />
          </Form.Item>

          <Form.Item name="sortOrder" label="排序号" initialValue={0}>
            <Input type="number" placeholder="请输入排序号" />
          </Form.Item>

          <Form.Item name="status" label="状态" initialValue={1}>
            <Select>
              <Select.Option value={1}>启用</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="description" label="岗位描述">
            <Input.TextArea rows={4} placeholder="请输入岗位描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PositionPage;
