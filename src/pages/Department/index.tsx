import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../../services/department';
import { getEmployees } from '../../services/employee';
import type { Department, Employee } from '../../types';
import './index.less';

const DepartmentPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'tree'>('table');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      console.log('Fetching departments...');
      const data = await getDepartments();
      console.log('Departments data:', data);
      setDepartments(data);
    } catch (error: any) {
      console.error('Fetch departments error:', error);
      message.error(error.response?.data?.message || error.message || '获取部门列表失败');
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
    setEditingDepartment(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Department) => {
    setEditingDepartment(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteDepartment(id);
      message.success('删除成功');
      fetchDepartments();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingDepartment) {
        await updateDepartment(editingDepartment.id, values);
        message.success('更新成功');
      } else {
        await createDepartment(values);
        message.success('创建成功');
      }
      
      setModalVisible(false);
      form.resetFields();
      fetchDepartments();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    {
      title: '部门名称',
      dataIndex: 'deptName',
      key: 'deptName',
    },
    {
      title: '部门编码',
      dataIndex: 'deptCode',
      key: 'deptCode',
    },
    {
      title: '上级部门',
      dataIndex: 'parentId',
      key: 'parentId',
      render: (parentId: number) => {
        if (parentId === 0) return '顶级部门';
        const parent = departments.find(d => d.id === parentId);
        return parent?.deptName || '-';
      },
    },
    {
      title: '负责人',
      dataIndex: 'managerId',
      key: 'managerId',
      render: (managerId: number) => {
        const manager = employees.find(e => e.id === managerId);
        return manager?.name || '-';
      },
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
      render: (text: string) => text || '-',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      render: (text: string) => text || '-',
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
      title: '操作',
      key: 'action',
      render: (_: any, record: Department) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个部门吗？"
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

  const parentDepartmentOptions = [
    { label: '顶级部门', value: 0 },
    ...departments
      .filter(d => !editingDepartment || d.id !== editingDepartment.id)
      .map(d => ({ label: d.deptName, value: d.id }))
  ];

  const managerOptions = employees.map(e => ({
    label: `${e.name} (${e.empNo})`,
    value: e.id
  }));

  return (
    <div className="department-page">
      <Card>
        <div className="page-header">
          <h2>部门管理</h2>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchDepartments}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增部门
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={departments}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingDepartment ? '编辑部门' : '新增部门'}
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
            name="deptName"
            label="部门名称"
            rules={[{ required: true, message: '请输入部门名称' }]}
          >
            <Input placeholder="请输入部门名称" />
          </Form.Item>

          <Form.Item
            name="deptCode"
            label="部门编码"
            rules={[{ required: true, message: '请输入部门编码' }]}
          >
            <Input placeholder="请输入部门编码" />
          </Form.Item>

          <Form.Item
            name="parentId"
            label="上级部门"
            initialValue={0}
          >
            <Select
              placeholder="请选择上级部门"
              options={parentDepartmentOptions}
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>

          <Form.Item name="managerId" label="部门负责人">
            <Select
              placeholder="请选择部门负责人"
              options={managerOptions}
              showSearch
              optionFilterProp="label"
              allowClear
            />
          </Form.Item>

          <Form.Item name="phone" label="联系电话">
            <Input placeholder="请输入联系电话" />
          </Form.Item>

          <Form.Item name="email" label="邮箱">
            <Input placeholder="请输入邮箱" />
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

          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DepartmentPage;
