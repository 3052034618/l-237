import { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  Space,
  Card,
  Tag,
  Tabs,
  App as AntdApp,
  Popconfirm,
  Row,
  Col,
} from 'antd';
import {
  Plus,
  Eye,
  Edit3,
  StopCircle,
  RefreshCw,
  TrendingUp,
  CalendarPlus,
  Tag as TagIcon,
  Percent,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import StatusBadge from '@/components/common/StatusBadge';
import { usePromotionStore } from '@/store/promotion.store';
import KpiCard from '@/components/cards/KpiCard';
import type { Promotion } from '@/types';

type TabKey = 'all' | 'active' | 'upcoming' | 'ended';

const promotionTypeConfig: Record<Promotion['type'], { label: string; color: string }> = {
  discount: { label: '折扣', color: 'blue' },
  fullReduce: { label: '满减', color: 'orange' },
  bundle: { label: '捆绑', color: 'purple' },
};

export default function PromotionList() {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { promotions, fetchPromotions } = usePromotionStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await fetchPromotions();
    } finally {
      setLoading(false);
    }
  };

  const activeCount = useMemo(
    () => promotions.filter((p) => p.status === 'active').length,
    [promotions]
  );

  const thisMonthNewCount = useMemo(() => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    return promotions.filter((p) => {
      const start = new Date(p.startTime);
      return start.getMonth() === thisMonth && start.getFullYear() === thisYear;
    }).length;
  }, [promotions]);

  const filteredPromotions = useMemo(() => {
    if (activeTab === 'all') return promotions;
    return promotions.filter((p) => p.status === activeTab);
  }, [promotions, activeTab]);

  const handleEndPromotion = (id: string) => {
    message.success(`活动 ${id} 已结束`);
  };

  const columns: ColumnsType<Promotion> = [
    {
      title: '活动名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text, record) => (
        <div className="flex items-center gap-2">
          <TagIcon className="w-4 h-4 text-primary-500" />
          <span className="font-medium text-gray-800">{text}</span>
          {record.maxDiscount > 0 && (
            <Tag color="red" className="ml-1">
              最高减¥{record.maxDiscount}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => {
        const config = promotionTypeConfig[type];
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: '时间范围',
      key: 'timeRange',
      width: 320,
      render: (_, record) => (
        <div className="text-sm">
          <div className="text-gray-700">{record.startTime}</div>
          <div className="text-gray-400 flex items-center gap-1">
            <span>至</span>
            <span>{record.endTime}</span>
          </div>
        </div>
      ),
    },
    {
      title: '参与商品数',
      dataIndex: 'products',
      key: 'productCount',
      width: 120,
      align: 'center',
      render: (products) => (
        <span className="font-semibold text-gray-700">{products.length}</span>
      ),
    },
    {
      title: '最低折扣率',
      key: 'minDiscount',
      width: 130,
      align: 'center',
      render: (_, record) => {
        if (record.type === 'discount' && record.rules.discountRate) {
          return (
            <span className="font-bold text-red-500">
              {(record.rules.discountRate * 10).toFixed(1)}折
            </span>
          );
        }
        if (record.type === 'fullReduce' && record.rules.condition && record.rules.reduceAmount) {
          return (
            <span className="text-orange-600 font-medium">
              满{record.rules.condition}减{record.rules.reduceAmount}
            </span>
          );
        }
        if (record.type === 'bundle' && record.rules.bundlePrice) {
          return (
            <span className="text-purple-600 font-medium">
              组合价¥{record.rules.bundlePrice}
            </span>
          );
        }
        return <span className="text-gray-400">-</span>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status) => {
        const mappedStatus =
          status === 'upcoming' ? 'pending' : status === 'ended' ? 'ended' : 'active';
        return <StatusBadge status={mappedStatus} />;
      },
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
            onClick={() => message.info('查看详情功能开发中')}
          >
            查看
          </Button>
          {record.status !== 'ended' && (
            <Button
              type="link"
              size="small"
              icon={<Edit3 className="w-4 h-4" />}
              className="text-blue-600"
              onClick={() => message.info('编辑功能开发中')}
            >
              编辑
            </Button>
          )}
          {record.status === 'active' && (
            <Popconfirm
              title="确定要结束此活动吗？"
              description="结束后将无法恢复"
              onConfirm={() => handleEndPromotion(record.id)}
              okText="确认结束"
              cancelText="取消"
              okButtonProps={{ danger: true }}
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<StopCircle className="w-4 h-4" />}
              >
                结束活动
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [
    { key: 'all', label: `全部 (${promotions.length})` },
    { key: 'active', label: `进行中 (${activeCount})` },
    { key: 'upcoming', label: `待开始 (${promotions.filter((p) => p.status === 'upcoming').length})` },
    { key: 'ended', label: `已结束 (${promotions.filter((p) => p.status === 'ended').length})` },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">促销活动列表</h1>
          <p className="text-sm text-gray-500 mt-1">管理所有促销活动，创建、编辑和结束活动</p>
        </div>
        <Space>
          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={loadData}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => navigate('/promotion/create')}
          >
            新建活动
          </Button>
        </Space>
      </div>

      <Row gutter={16}>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title="进行中活动"
            value={activeCount}
            icon={TrendingUp}
            color="primary"
            trend={12}
            trendUp
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title="本月新增"
            value={thisMonthNewCount}
            icon={CalendarPlus}
            color="accent"
            trend={8}
            trendUp
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title="总活动数"
            value={promotions.length}
            icon={TagIcon}
            color="blue"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            title="平均折扣"
            value={85}
            icon={Percent}
            color="cyan"
            suffix="%"
          />
        </Col>
      </Row>

      <Card className="shadow-sm">
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as TabKey)}
          items={tabItems}
          className="mb-4"
        />
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filteredPromotions}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSize: 10,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
}
