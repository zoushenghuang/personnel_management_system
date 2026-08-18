import React, { useState, useEffect } from 'react';
import { Table, Button, Space, message, Card, Input, Select, DatePicker, Tag, Modal, Descriptions, Popconfirm } from 'antd';
import { ReloadOutlined, SearchOutlined, DeleteOutlined, EyeOutlined, ClearOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getLogs, searchLogs, deleteLog, deleteLogs, clearLogs, type OperationLog } from '../../services/operationLog';
import './index.less';

const { RangePicker } = DatePicker;

const OperationLogPage: React.FC = () => {
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<OperationLog | null>(null);

  // 搜索条件
  const [searchParams, setSearchParams] = useState<{
    username?: string;
    operation?: string;
    status?: string;
    startTime?: string;
    endTime?: string;
  }>({});

  useEffect(() => {
    fetchLogs();
  }, [page, size]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await getLogs(page, size);
      setLogs(data.content);
      setTotal(data.totalElements);
    } catch (error: any) {
      message.error(error.response?.data?.message || '获取日志失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const data = await searchLogs({
        ...searchParams,
        page,
        size,
      });
      setLogs(data.content);
      setTotal(data.totalElements);
    } catch (error: any) {
      message.error(error.response?.data?.message || '搜索失败');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearchParams({});
    setPage(0);
    fetchLogs();
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteLog(id);
      message.success('删除成功');
      fetchLogs();
    } catch (error: any) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的日志');
      return;
    }
    try {
      await deleteLogs(selectedRowKeys as number[]);
      message.success('批量删除成功');
      setSelectedRowKeys([]);
      fetchLogs();
    } catch (error: any) {
      message.error(error.response?.data?.message || '批量删除失败');
    }
  };

  const handleClearAll = async () => {
    try {
      await clearLogs();
      message.success('清空成功');
      fetchLogs();
    } catch (error: any) {
      message.error(error.response?.data?.message || '清空失败');
    }
  };

  const handleViewDetail = (record: OperationLog) => {
    setSelectedLog(record);
    setDetailModalVisible(true);
  };

  const columns = [
    {
      title: '操作用户',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '操作描述',
      dataIndex: 'operation',
      key: 'operation',
      width: 150,
    },
    {
      title: 'IP地址',
      dataIndex: 'ip',
      key: 'ip',
      width: 130,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => (
        <Tag color={status === '成功' ? 'success' : 'error'}>{status}</Tag>
      ),
    },
    {
      title: '执行时长',
      dataIndex: 'executionTime',
      key: 'executionTime',
      width: 100,
      render: (time: number) => `${time}ms`,
    },
    {
      title: '操作时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: OperationLog) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Popconfirm title="确定删除此日志吗？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  };

  return (
    <div className="operation-log-page">
      <Card>
        <div className="search-bar">
          <Space wrap>
            <Input
              placeholder="操作用户"
              value={searchParams.username}
              onChange={(e) => setSearchParams({ ...searchParams, username: e.target.value })}
              style={{ width: 150 }}
            />
            <Input
              placeholder="操作描述"
              value={searchParams.operation}
              onChange={(e) => setSearchParams({ ...searchParams, operation: e.target.value })}
              style={{ width: 150 }}
            />
            <Select
              placeholder="状态"
              value={searchParams.status}
              onChange={(value) => setSearchParams({ ...searchParams, status: value })}
              style={{ width: 120 }}
              allowClear
            >
              <Select.Option value="成功">成功</Select.Option>
              <Select.Option value="失败">失败</Select.Option>
            </Select>
            <RangePicker
              showTime
              onChange={(dates) => {
                if (dates) {
                  setSearchParams({
                    ...searchParams,
                    startTime: dates[0]?.format('YYYY-MM-DD HH:mm:ss'),
                    endTime: dates[1]?.format('YYYY-MM-DD HH:mm:ss'),
                  });
                } else {
                  setSearchParams({
                    ...searchParams,
                    startTime: undefined,
                    endTime: undefined,
                  });
                }
              }}
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              搜索
            </Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>

        <div className="action-bar">
          <Space>
            <Popconfirm title="确定删除选中的日志吗？" onConfirm={handleBatchDelete}>
              <Button danger icon={<DeleteOutlined />} disabled={selectedRowKeys.length === 0}>
                批量删除
              </Button>
            </Popconfirm>
            <Popconfirm title="确定清空所有日志吗？此操作不可恢复！" onConfirm={handleClearAll}>
              <Button danger icon={<ClearOutlined />}>
                清空日志
              </Button>
            </Popconfirm>
          </Space>
        </div>

        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            current: page + 1,
            pageSize: size,
            total,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, pageSize) => {
              setPage(page - 1);
              setSize(pageSize);
            },
          }}
        />
      </Card>

      {/* 日志详情模态框 */}
      <Modal
        title="日志详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {selectedLog && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="操作用户">{selectedLog.username}</Descriptions.Item>
            <Descriptions.Item label="操作描述">{selectedLog.operation}</Descriptions.Item>
            <Descriptions.Item label="方法名">{selectedLog.method}</Descriptions.Item>
            <Descriptions.Item label="请求参数">
              <pre style={{ maxHeight: 200, overflow: 'auto' }}>{selectedLog.params}</pre>
            </Descriptions.Item>
            <Descriptions.Item label="IP地址">{selectedLog.ip}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={selectedLog.status === '成功' ? 'success' : 'error'}>{selectedLog.status}</Tag>
            </Descriptions.Item>
            {selectedLog.errorMsg && (
              <Descriptions.Item label="错误信息">
                <pre style={{ maxHeight: 200, overflow: 'auto', color: 'red' }}>{selectedLog.errorMsg}</pre>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="执行时长">{selectedLog.executionTime}ms</Descriptions.Item>
            <Descriptions.Item label="操作时间">
              {dayjs(selectedLog.createTime).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default OperationLogPage;
