import { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  Space,
  Select,
  DatePicker,
  Card,
  Row,
  Col,
  App as AntdApp,
  Modal,
} from 'antd';
import {
  Plus,
  Search,
  Eye,
  CheckCircle2,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import StatusBadge from '@/components/common/StatusBadge';
import { useReplenishmentStore } from '@/store/replenishment.store';
import type { ReplenishmentPlan } from '@/types';
import storesData from '@/mock/stores.json';

const { RangePicker } = DatePicker;
const { Option } = Select;

type PlanStatus = ReplenishmentPlan['status'] | 'all';

export default function ReplenishmentList() {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { plans, fetchPlans, approvePlan } = useReplenishmentStore();
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [statusFilter, setStatusFilter] = useState<PlanStatus>('all');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [storeFilter, setStoreFilter] = useState<string | undefined>(undefined);
  const [batchApproveModal, setBatchApproveModal] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await fetchPlans();
    } finally {
      setLoading(false);
    }
  };

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      if (statusFilter !== 'all' && plan.status !== statusFilter) return false;
      if (storeFilter && plan.storeId !== storeFilter) return false;
      if (dateRange && dateRange[0] && dateRange[1]) {
        const planDate = new Date(plan.createTime);
        const start = dateRange[0].startOf('day').toDate();
        const end = dateRange[1].endOf('day').toDate();
        if (planDate < start || planDate > end) return false;
      }
      return true;
    });
  }, [plans, statusFilter, dateRange, storeFilter]);

  const totalItems = useMemo(
    () => filteredPlans.reduce((sum, p) => sum + p.items.length, 0),
    [filteredPlans]
  );

  const totalQuantity = useMemo(
    () =>
      filteredPlans.reduce(
        (sum, p) => sum + p.items.reduce((s, i) => s + i.requestQuantity, 0),
        0
      ),
    [filteredPlans]
  );

  const handleBatchApprove = async () => {
    setBatchLoading(true);
    try {
      const pendingIds = selectedRowKeys.filter((key) => {
        const plan = plans.find((p) => p.id === key);
        return plan?.status === 'pending';
      });
      for (const id of pendingIds) {
        await approvePlan(String(id));
      }
      message.success(`成功审批 ${pendingIds.length} 个计划`);
      setSelectedRowKeys([]);
      setBatchApproveModal(false);
    } catch {
      message.error('批量审批失败');
    } finally {
      setBatchLoading(false);
    }
  };

  const columns: ColumnsType<ReplenishmentPlan> = [
    {
      title: '计划编号',
      dataIndex: 'id',
      key: 'id',
      width: 130,
      render: (text) => <span className="font-mono text-gray-700">{text}</span>,
    },
    {
      title: '计划日期',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (text) => <span>{text.split(' ')[0]}</span>,
    },
    {
      title: '门店',
      dataIndex: 'storeName',
      key: 'storeName',
      width: 160,
    },
    {
      title: '商品数',
      key: 'itemCount',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <span className="font-semibold text-gray-700">{record.items.length}</span>
      ),
    },
    {
      title: '预计数量',
      key: 'totalQuantity',
      width: 120,
      align: 'center',
      render: (_, record) => (
        <span className="font-semibold text-primary-600">
          {record.items.reduce((sum, i) => sum + i.requestQuantity, 0)}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTimeFull',
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<Eye className="w-4 h-4" />}
            onClick={() => navigate(`/replenishment/${record.id}`)}
          >
            查看详情
          </Button>
          {record.status === 'pending' && (
            <Button
              type="link"
              size="small"
              icon={<CheckCircle2 className="w-4 h-4" />}
              className="text-green-600"
              onClick={async () => {
                await approvePlan(record.id);
                message.success('审批成功');
              }}
            >
              审批
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
    getCheckboxProps: (record: ReplenishmentPlan) => ({
      disabled: record.status !== 'pending',
    }),
  };

  const pendingSelectedCount = selectedRowKeys.filter((key) => {
    const plan = plans.find((p) => p.id === key);
    return plan?.status === 'pending';
  }).length;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">补货计划列表</h1>
          <p className="text-sm text-gray-500 mt-1">
            共 {filteredPlans.length} 个计划，{totalItems} 种商品，预计 {totalQuantity} 件
          </p>
        </div>
        <Space>
          <Button
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={loadData}
          >
            刷新
          </Button>
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            disabled
          >
            新建计划
          </Button>
        </Space>
      </div>

      <Card className="shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">筛选条件</span>
        </div>
        <Row gutter={16}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div className="space-y-2">
              <label className="text-sm text-gray-600">状态</label>
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: '100%' }}
                allowClear
              >
                <Option value="all">全部</Option>
                <Option value="pending">待审批</Option>
                <Option value="approved">已通过</Option>
                <Option value="confirmed">已确认</Option>
                <Option value="shipped">已发货</Option>
                <Option value="cancelled">已取消</Option>
              </Select>
            </div>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div className="space-y-2">
              <label className="text-sm text-gray-600">日期范围</label>
              <RangePicker
                value={dateRange as any}
                onChange={setDateRange as any}
                style={{ width: '100%' }}
              />
            </div>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div className="space-y-2">
              <label className="text-sm text-gray-600">门店</label>
              <Select
                value={storeFilter}
                onChange={setStoreFilter}
                style={{ width: '100%' }}
                allowClear
                placeholder="选择门店"
              >
                {storesData.map((store) => (
                  <Option key={store.id} value={store.id}>
                    {store.name}
                  </Option>
                ))}
              </Select>
            </div>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <div className="space-y-2">
              <label className="text-sm text-gray-600">&nbsp;</label>
              <Space>
                <Button
                  type="primary"
                  icon={<Search className="w-4 h-4" />}
                  onClick={loadData}
                >
                  查询
                </Button>
                <Button
                  onClick={() => {
                    setStatusFilter('all');
                    setDateRange(null);
                    setStoreFilter(undefined);
                  }}
                >
                  重置
                </Button>
              </Space>
            </div>
          </Col>
        </Row>
      </Card>

      {pendingSelectedCount > 0 && (
        <Card className="shadow-sm border-primary-200 bg-primary-50/50">
          <div className="flex items-center justify-between">
            <span className="text-sm">
              已选择 <span className="font-bold text-primary-600">{pendingSelectedCount}</span> 个待审批计划
            </span>
            <Button
              type="primary"
              icon={<CheckCircle2 className="w-4 h-4" />}
              onClick={() => setBatchApproveModal(true)}
            >
              批量审批
            </Button>
          </div>
        </Card>
      )}

      <Card className="shadow-sm">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredPlans}
          rowSelection={rowSelection}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSize: 10,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title="批量审批确认"
        open={batchApproveModal}
        onOk={handleBatchApprove}
        onCancel={() => setBatchApproveModal(false)}
        confirmLoading={batchLoading}
        okText="确认审批"
        cancelText="取消"
      >
        <p className="text-gray-600">
          确定要批量审批选中的 <span className="font-bold text-primary-600">{pendingSelectedCount}</span> 个补货计划吗？
        </p>
      </Modal>
    </div>
  );
}
