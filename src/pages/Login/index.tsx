import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message, Checkbox, Divider } from 'antd';
import { UserOutlined, LockOutlined, ApartmentOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { ROUTES, MESSAGES } from '../../constants';
import './index.less';

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const onFinish = async (values: { username: string; password: string; remember?: boolean }) => {
    setLoading(true);
    const result = await login(values.username, values.password);
    setLoading(false);

    if (result.success) {
      message.success(MESSAGES.LOGIN_SUCCESS);
      navigate(ROUTES.HOME);
    } else {
      message.error(result.message || MESSAGES.LOGIN_FAILED);
    }
  };

  return (
    <div className="login-page">
      {/* 背景装饰 */}
      <div className="bg-decoration circle-1" />
      <div className="bg-decoration circle-2" />
      <div className="bg-decoration circle-3" />

      {/* 左侧品牌信息（大屏显示） */}
      <div className="login-left">
        <div className="brand">
          <div className="brand-logo">
            <ApartmentOutlined />
          </div>
          <div className="brand-name">企业人事管理系统</div>
        </div>
        <h1 className="welcome-title">统一管理员工、考勤、薪资与培训</h1>
        <p className="welcome-subtitle">
          面向中小企业的人事数字化平台，支持员工档案、组织架构、考勤与薪资核算、培训全生命周期管理。
        </p>
        <ul className="feature-list">
          <li>员工档案与组织架构一体化管理</li>
          <li>考勤记录、异常与统计分析</li>
          <li>薪资核算、明细与台账导出</li>
          <li>培训计划、学习反馈与效果沉淀</li>
        </ul>
      </div>

      {/* 登录卡片 */}
      <Card className="login-card">
        <div className="login-header">
          <div className="logo-wrapper">
            <SafetyCertificateOutlined className="login-icon" />
          </div>
          <h1 className="login-title">欢迎登录</h1>
          <p className="login-subtitle">使用账号密码进入系统</p>
        </div>

        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          className="login-form"
          initialValues={{ remember: true }}
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名!' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码!' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>

          <div className="login-options">
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>记住我</Checkbox>
            </Form.Item>
            <span className="login-hint">按 Enter 也可提交</span>
          </div>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading} className="login-button">
              立即登录
            </Button>
          </Form.Item>
        </Form>

        <Divider style={{ margin: '12px 0 0 0' }} />
        <div className="login-footer">
          {/* <div className="test-account">测试账号：admin / admin123</div> */}
          <div className="footer-note">如无法登录，请确认后端服务与数据库已启动。</div>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
