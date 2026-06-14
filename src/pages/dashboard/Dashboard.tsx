import { useEffect, useState } from 'react';
import { Row, Col, List, Skeleton, Badge, Empty, Tag, Spin } from 'antd';
import {
  DollarSign,
  ShoppingBag,
  Users,
  TrendingUp,
  AlertTriangle,
  CalendarClock,
  Package,
  Sparkles,
  ClockAlert,
  Cpu,
  UserRoundCheck,
  Bell,
  AlertCircle,
} from 'lucide-react';
import KpiCard from '@/components/cards/KpiCard';
import SalesTrendChart from '@/components/charts/SalesTrendChart';
import CategoryPieChart from '@/components/charts/CategoryPieChart';
import HeatmapFloorPlan from '@/components/charts/HeatmapFloorPlan';
import { useDashboardStore } from '@/store/dashboard.store';
import type { AlertItem } from '@/types';
import { cn } from '@/lib/utils';

const alertTypeConfig: Record<
  AlertItem['type'],
  { icon: typeof Bell; color: string; bg: string }
> = {
  lowStock: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
  schedulingConflict: { icon: CalendarClock, color: 'text-orange-500', bg: 'bg-orange-50' },
  promotionExpiring: { icon: Sparkles, color: 'text-purple-500', bg: 'bg-purple-50' },
  expiringProduct: { icon: ClockAlert, color: 'text-red-500', bg: 'bg-red-50' },
  deviceFault: { icon: Cpu, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  employeeLeave: { icon: UserRoundCheck, color: 'text-blue-500', bg: 'bg-blue-50' },
};

const severityColor: Record<AlertItem['severity'], string> = {
  error: 'red',
  warning: 'orange',
  info: 'blue',
};

const severityText: Record<AlertItem['severity'], string> = {
  error: '紧急',
  warning: '警告',
  info: '提示',
};

export default function Dashboard() {
  const { summary, alerts, fetchSummary, fetchAlerts, fetchHeatmap, markAlertRead } =
    useDashboardStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchSummary(), fetchAlerts(), fetchHeatmap()]);
      setLoading(false);
    };
    loadData();
  }, [fetchSummary, fetchAlerts, fetchHeatmap]);

  const handleAlertClick = async (alert: AlertItem) => {
    if (alert.status === 'unread') {
      await markAlertRead(alert.id);
    }
  };

  const unreadCount = alerts.filter((a) => a.status === 'unread').length;

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in-up">
        <div>
          <h1 className="page-title">运营驾驶舱</h1>
          <p className="text-gray-500 mt-1">实时掌握门店运营动态，数据驱动智慧决策</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge count={unreadCount} size="small" offset={[-2, 2]}>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-card">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">预警通知</span>
            </div>
          </Badge>
        </div>
      </div>

      <Row gutter={[20, 20]} className="mb-5">
        {loading ? (
          <>
            {[0, 1, 2, 3].map((i) => (
              <Col xs={24} sm={12} lg={6} key={i}>
                <div className="bg-white rounded-2xl p-5 shadow-card">
                  <Skeleton active paragraph={{ rows: 3 }} title={false} />
                </div>
              </Col>
            ))}
          </>
        ) : (
          <>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ animationDelay: '0.05s' }}>
                <KpiCard
                  title="今日销售额"
                  value={Math.round(summary.todaySales)}
                  trend={12.5}
                  trendUp={true}
                  icon={DollarSign}
                  color="primary"
                  prefix="¥"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ animationDelay: '0.1s' }}>
                <KpiCard
                  title="今日订单数"
                  value={summary.todayOrders}
                  trend={8.3}
                  trendUp={true}
                  icon={ShoppingBag}
                  color="accent"
                  suffix=" 单"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ animationDelay: '0.15s' }}>
                <KpiCard
                  title="今日客流量"
                  value={summary.todayVisitors}
                  trend={5.2}
                  trendUp={true}
                  icon={Users}
                  color="blue"
                  suffix=" 人"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ animationDelay: '0.2s' }}>
                <KpiCard
                  title="毛利率"
                  value={Math.round(summary.grossMargin * 10)}
                  trend={2.1}
                  trendUp={false}
                  icon={TrendingUp}
                  color="purple"
                  suffix="%"
                />
              </div>
            </Col>
          </>
        )}
      </Row>

      <Row gutter={[20, 20]} className="mb-5">
        <Col xs={24} lg={14}>
          <div style={{ animationDelay: '0.25s' }}>{loading ? <ChartSkeleton /> : <SalesTrendChart />}</div>
        </Col>
        <Col xs={24} lg={10}>
          <div style={{ animationDelay: '0.3s' }}>{loading ? <ChartSkeleton /> : <CategoryPieChart />}</div>
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} xl={16}>
          <div style={{ animationDelay: '0.35s' }}>
            {loading ? (
              <div className="bg-white rounded-2xl p-5 shadow-card h-full min-h-[400px]">
                <Skeleton active paragraph={{ rows: 8 }} />
              </div>
            ) : (
              <HeatmapFloorPlan />
            )}
          </div>
        </Col>

        <Col xs={24} xl={8}>
          <div
            className="bg-white rounded-2xl shadow-card h-full animate-fade-in-up"
            style={{ animationDelay: '0.4s' }}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-accent-500" />
                  预警通知
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  共 {alerts.length} 条，待处理 {unreadCount} 条
                </p>
              </div>
              {loading && <Spin size="small" />}
            </div>

            <div className="max-h-[480px] overflow-y-auto">
              {loading ? (
                <div className="p-5 space-y-4">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} active paragraph={{ rows: 2 }} title={false} avatar />
                  ))}
                </div>
              ) : alerts.length === 0 ? (
                <div className="py-12">
                  <Empty description="暂无预警通知" />
                </div>
              ) : (
                <List
                  dataSource={alerts}
                  renderItem={(item, index) => {
                    const config = alertTypeConfig[item.type];
                    const IconComponent = config.icon;
                    const isUnread = item.status === 'unread';

                    return (
                      <List.Item
                        key={item.id}
                        onClick={() => handleAlertClick(item)}
                        className={cn(
                          'px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200 animate-fade-in-up border-b border-gray-50 last:border-b-0',
                          isUnread && 'bg-primary-50/30'
                        )}
                        style={{ animationDelay: `${0.45 + index * 0.05}s` }}
                      >
                        <div className="flex items-start gap-3 w-full">
                          <div
                            className={cn(
                              'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                              config.bg
                            )}
                          >
                            <IconComponent className={cn('w-5 h-5', config.color)} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900 truncate">{item.title}</span>
                              <Tag color={severityColor[item.severity]} className="flex-shrink-0 m-0">
                                {severityText[item.severity]}
                              </Tag>
                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-sm text-gray-500 line-clamp-2 mb-1.5">
                              {item.description}
                            </p>
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                              <ClockAlert className="w-3 h-3" />
                              {item.createTime}
                            </p>
                          </div>
                        </div>
                      </List.Item>
                    );
                  }}
                />
              )}
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-card h-full">
      <div className="mb-4">
        <Skeleton.Input active size="small" style={{ width: 160 }} />
        <Skeleton.Input active size="small" style={{ width: 200, marginTop: 8 }} />
      </div>
      <Skeleton active paragraph={{ rows: 8 }} title={false} />
    </div>
  );
}
