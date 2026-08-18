import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Spin, message, Button, Modal, Form, Input } from 'antd';
import { EditOutlined, UserOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import type { Employee } from '../../types';
import './index.less';

const MyInfoPage: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchMyInfo();
  }, []);

  const fetchMyInfo = async () => {
    setLoading(true);
    try {
      // 根据当前登录用户获取员工信息
      const response = await api.get(`/api/employees/user/${user?.username}`);
      setEmployee(response.data);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取个人信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (employee && employee.id) {
      form.setFieldsValue({
        phone: employee.phone,
        email: employee.email,
        address: employee.address,
      });
      setEditModalVisible(true);
    } else {
      message.warning('未关联员工信息，无法编辑');
    }
  };

  const handleUpdate = async () => {
    try {
      const values = await form.validateFields();
      await api.put(`/api/employees/${employee?.id}`, {
        ...employee,
        ...values,
      });
      message.success('更新成功');
      setEditModalVisible(false);
      fetchMyInfo();
    } catch (error: any) {
      if (error.errorFields) return;
      message.error(error.response?.data?.message || '更新失败');
    }
  };

  if (loading) {
    return (
      <div className="my-info-page loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (!employee || employee.empNo === '未关联') {
    return (
      <div className="my-info-page">
        <Card
          title={
            <div className="card-title">
              <UserOutlined /> 我的信息
            </div>
          }
        >
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <UserOutlined style={{ fontSize: 64, color: '#ccc', marginBottom: 20 }} />
            <h3>未关联员工信息</h3>
            <p style={{ color: '#999' }}>
              您的账号尚未关联员工档案，请联系管理员进行关联。
            </p>
            <p style={{ color: '#999', marginTop: 10 }}>
              当前登录用户：<strong>{user?.username}</strong>
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="my-info-page">
      <Card
        title={
          <div className="card-title">
            <UserOutlined /> 我的信息
          </div>
        }
        extra={
          employee.id && (
            <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
              编辑个人信息
            </Button>
          )
        }
      >
        <Descriptions bordered column={2}>
          <Descriptions.Item label="工号">{employee.empNo}</Descriptions.Item>
          <Descriptions.Item label="姓名">{employee.name}</Descriptions.Item>
          <Descriptions.Item label="性别">{employee.gender}</Descriptions.Item>
          <Descriptions.Item label="出生日期">{employee.birthDate}</Descriptions.Item>
          <Descriptions.Item label="身份证号">{employee.idCard}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{employee.phone}</Descriptions.Item>
          <Descriptions.Item label="邮箱" span={2}>{employee.email}</Descriptions.Item>
          <Descriptions.Item label="地址" span={2}>{employee.address}</Descriptions.Item>
          <Descriptions.Item label="部门">{employee.deptId}</Descriptions.Item>
          <Descriptions.Item label="岗位">{employee.positionId}</Descriptions.Item>
          <Descriptions.Item label="入职日期">{employee.hireDate}</Descriptions.Item>
          <Descriptions.Item label="员工状态">{employee.status}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Modal
        title="编辑个人信息"
        open={editModalVisible}
        onOk={handleUpdate}
        onCancel={() => setEditModalVisible(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="phone"
            label="联系电话"
            rules={[{ required: true, message: '请输入联系电话' }]}
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item name="address" label="地址">
            <Input.TextArea rows={3} placeholder="请输入地址" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MyInfoPage;
