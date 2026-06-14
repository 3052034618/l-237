import { useState, useEffect, useMemo } from 'react';
import {
  DatePicker,
  Select,
  Button,
  Tabs,
  Table,
  Progress,
  Segmented,
  Spin,
  App as AntdApp,
} from 'antd';
import type { TabsProps, TableColumnsType } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import {
  DollarSign,
  ShoppingCart,
  Percent,
  Receipt,
  Warehouse,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
  Search,
} from 'lucide-react';
import { useReportsStore } from '@/store/reports.store';
import KpiCard from '@/components/cards/KpiCard';
import CategoryPieChart from '@/components/charts/CategoryPieChart';
import { formatCurrency, formatNumber, formatDate } from '@/utils/format';
import type { SalesStats } from '@/types';
import storesData from '@/mock/stores.json';

const { RangePicker } = DatePicker;

const CATEGORIES = ['生鲜', '食品', '日用品', '饮料', '冷冻', '调味品'];

type TimeRange = 'today' | 'week' | 'month' | 'custom';

interface CategoryDetail {
  category: string;
  sales: number;
  percentage: number;
  grossMargin: number;
  turnoverDays: number;
}

interface InventoryKpi {
  totalInventoryValue: number;
  inventoryTurnoverDays: number;
  slowMovingItems: number;
  safetyStockWarnings: number;
}

export default function Reports() {
  const { message } = AntdApp.useApp();
  const { salesStats, fetchSalesStats } = useReportsStore();
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [customDateRange, setCustomDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const dateRange = useMemo(() => {
    switch (timeRange) {
      case 'today':
        return [dayjs(), dayjs()];
      case 'week':
        return [dayjs().subtract(6, 'day'), dayjs()];
      case 'month':
        return [dayjs().subtract(29, 'day'), dayjs()];
      case 'custom':
        return customDateRange;
      default:
        return [dayjs().subtract(6, 'day'), dayjs()];
    }
  }, [timeRange, customDateRange]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      if (dateRange) {
        await fetchSalesStats({
          startDate: dateRange[0].format('YYYY-MM-DD'),
          endDate: dateRange[1].format('YYYY-MM-DD'),
        });
      }
      message.success('数据查询成功');
    } catch {
      message.error('数据查询失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const totalSales = useMemo(
    () => salesStats.reduce((sum, s) => sum + s.totalSales, 0),
    [salesStats]
  );
  const totalOrders = useMemo(
    () => salesStats.reduce((sum, s) => sum + s.orderCount, 0),
    [salesStats]
  );
  const averageOrderValue = useMemo(
    () => (totalOrders > 0 ? totalSales / totalOrders : 0),
    [totalSales, totalOrders]
  );
  const grossMargin = 28.5;

  const salesOrderChartOption: EChartsOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E4E7EB',
        borderWidth: 1,
        textStyle: { color: '#323F4B' },
      },
      legend: {
        data: ['销售额', '订单数'],
        top: 0,
        right: 0,
        textStyle: { color: '#52606D', fontSize: 12 },
      },
      grid: {
        left: 60,
        right: 60,
        top: 50,
        bottom: 40,
      },
      xAxis: {
        type: 'category',
        data: salesStats.map((s) => dayjs(s.date).format('MM-DD')),
        axisLine: { lineStyle: { color: '#E4E7EB' } },
        axisLabel: { color: '#7B8794', fontSize: 11 },
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: '销售额(元)',
          nameTextStyle: { color: '#7B8794', fontSize: 11 },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: '#7B8794',
            fontSize: 11,
            formatter: (v: number) =>
              v >= 10000 ? (v / 10000).toFixed(0) + '万' : v.toString(),
          },
          splitLine: { lineStyle: { color: '#F5F7FA', type: 'dashed' } },
        },
        {
          type: 'value',
          name: '订单数',
          nameTextStyle: { color: '#7B8794', fontSize: 11 },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: '#7B8794', fontSize: 11 },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '销售额',
          type: 'bar',
          data: salesStats.map((s) => s.totalSales),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#0F5132' },
                { offset: 1, color: '#0F513266' },
              ],
            },
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: 16,
        },
        {
          name: '订单数',
          type: 'line',
          yAxisIndex: 1,
          data: salesStats.map((s) => s.orderCount),
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { color: '#FF6B35', width: 3 },
          itemStyle: { color: '#FF6B35' },
        },
      ],
    }),
    [salesStats]
  );

  const dailyDetailColumns: TableColumnsType<SalesStats> = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      render: (v) => formatDate(v),
      width: 120,
    },
    {
      title: '销售额',
      dataIndex: 'totalSales',
      key: 'totalSales',
      render: (v) => formatCurrency(v),
      sorter: (a, b) => a.totalSales - b.totalSales,
    },
    {
      title: '订单数',
      dataIndex: 'orderCount',
      key: 'orderCount',
      render: (v) => formatNumber(v),
      sorter: (a, b) => a.orderCount - b.orderCount,
    },
    {
      title: '客单价',
      dataIndex: 'averageOrderValue',
      key: 'averageOrderValue',
      render: (v) => formatCurrency(v),
      sorter: (a, b) => a.averageOrderValue - b.averageOrderValue,
    },
    {
      title: '客流数',
      dataIndex: 'customerCount',
      key: 'customerCount',
      render: (v) => formatNumber(v),
      sorter: (a, b) => a.customerCount - b.customerCount,
    },
  ];

  const categoryDetails: CategoryDetail[] = useMemo(() => {
    const map = new Map<string, number>();
    salesStats.forEach((s) => {
      s.salesByCategory.forEach((c) => {
        if (selectedCategories.length === 0 || selectedCategories.includes(c.category)) {
          map.set(c.category, (map.get(c.category) || 0) + c.amount);
        }
      });
    });
    const total = Array.from(map.values()).reduce((a, b) => a + b, 0);
    return Array.from(map.entries())
      .map(([category, sales]) => ({
        category,
        sales,
        percentage: total > 0 ? (sales / total) * 100 : 0,
        grossMargin: 20 + Math.random() * 15,
        turnoverDays: 15 + Math.random() * 30,
      }))
      .sort((a, b) => b.sales - a.sales);
  }, [salesStats, selectedCategories]);

  const categoryRankChartOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E4E7EB',
        borderWidth: 1,
        textStyle: { color: '#323F4B' },
        formatter: (params: any) => {
          const p = Array.isArray(params) ? params[0] : params;
          return `<div style="padding: 4px 8px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${p.axisValue}</div>
            <div>销售额：<span style="font-weight: 600;">${formatCurrency(p.value)}</span></div>
          </div>`;
        },
      },
      grid: {
        left: 80,
        right: 40,
        top: 20,
        bottom: 20,
      },
      xAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#7B8794',
          fontSize: 11,
          formatter: (v: number) =>
            v >= 10000 ? (v / 10000).toFixed(1) + '万' : v.toString(),
        },
        splitLine: { lineStyle: { color: '#F5F7FA', type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: categoryDetails.map((c) => c.category).reverse(),
        axisLine: { lineStyle: { color: '#E4E7EB' } },
        axisLabel: { color: '#7B8794', fontSize: 12 },
        axisTick: { show: false },
      },
      series: [
        {
          type: 'bar',
          data: categoryDetails.map((c) => c.sales).reverse(),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#FF6B3566' },
                { offset: 1, color: '#FF6B35' },
              ],
            },
            borderRadius: [0, 4, 4, 0],
          },
          barWidth: 18,
          label: {
            show: true,
            position: 'right',
            formatter: (params: any) => formatCurrency(params.value),
            color: '#52606D',
            fontSize: 11,
          },
        },
      ],
    }),
    [categoryDetails]
  );

  const categoryDetailColumns: TableColumnsType<CategoryDetail> = [
    { title: '品类', dataIndex: 'category', key: 'category', width: 120 },
    {
      title: '销售额',
      dataIndex: 'sales',
      key: 'sales',
      render: (v) => formatCurrency(v),
      sorter: (a, b) => a.sales - b.sales,
    },
    {
      title: '占比',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (v: number) => (
        <Progress percent={v} size="small" format={(p) => `${p?.toFixed(1)}%`} />
      ),
      sorter: (a, b) => a.percentage - b.percentage,
    },
    {
      title: '毛利率',
      dataIndex: 'grossMargin',
      key: 'grossMargin',
      render: (v: number) => `${v.toFixed(1)}%`,
      sorter: (a, b) => a.grossMargin - b.grossMargin,
    },
    {
      title: '库存周转天数',
      dataIndex: 'turnoverDays',
      key: 'turnoverDays',
      render: (v: number) => `${v.toFixed(1)}天`,
      sorter: (a, b) => a.turnoverDays - b.turnoverDays,
    },
  ];

  const inventoryKpi: InventoryKpi = useMemo(
    () => ({
      totalInventoryValue: 1250000 + Math.random() * 500000,
      inventoryTurnoverDays: 22 + Math.random() * 10,
      slowMovingItems: 45 + Math.floor(Math.random() * 30),
      safetyStockWarnings: 12 + Math.floor(Math.random() * 20),
    }),
    [salesStats.length]
  );

  const inventoryTrendChartOption: EChartsOption = useMemo(
    () => {
      const dates = salesStats.map((s) => dayjs(s.date).format('MM-DD'));
      const data = salesStats.map((_, i) => 20 + Math.sin(i / 3) * 5 + Math.random() * 3);
      return {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#E4E7EB',
          borderWidth: 1,
          textStyle: { color: '#323F4B' },
        },
        grid: {
          left: 50,
          right: 20,
          top: 30,
          bottom: 40,
        },
        xAxis: {
          type: 'category',
          data: dates,
          boundaryGap: false,
          axisLine: { lineStyle: { color: '#E4E7EB' } },
          axisLabel: { color: '#7B8794', fontSize: 11 },
          axisTick: { show: false },
        },
        yAxis: {
          type: 'value',
          name: '天数',
          nameTextStyle: { color: '#7B8794', fontSize: 11 },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: '#7B8794', fontSize: 11 },
          splitLine: { lineStyle: { color: '#F5F7FA', type: 'dashed' } },
        },
        series: [
          {
            type: 'line',
            data,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            showSymbol: false,
            lineStyle: { color: '#8B5CF6', width: 3 },
            itemStyle: { color: '#8B5CF6' },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: '#8B5CF630' },
                  { offset: 1, color: '#8B5CF600' },
                ],
              },
            },
          },
        ],
      };
    },
    [salesStats]
  );

  const tabItems: TabsProps['items'] = [
    {
      key: 'sales',
      label: '销售概览',
      children: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="销售额"
              value={totalSales}
              trend={12.5}
              trendUp
              icon={DollarSign}
              color="primary"
              prefix="¥"
            />
            <KpiCard
              title="订单数"
              value={totalOrders}
              trend={8.3}
              trendUp
              icon={ShoppingCart}
              color="accent"
              suffix="单"
            />
            <KpiCard
              title="毛利率"
              value={Math.round(grossMargin * 100)}
              trend={1.2}
              trendUp
              icon={Percent}
              color="blue"
              suffix="%"
            />
            <KpiCard
              title="客单价"
              value={Math.round(averageOrderValue * 100)}
              trend={3.8}
              trendUp={false}
              icon={Receipt}
              color="purple"
              prefix="¥"
            />
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-card">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">每日销售趋势</h3>
              <p className="text-sm text-gray-500 mt-1">销售额与订单数双维度对比</p>
            </div>
            <ReactECharts
              option={salesOrderChartOption}
              style={{ height: 340, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-card">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">按日销售明细</h3>
            </div>
            <Table
              columns={dailyDetailColumns}
              dataSource={salesStats}
              rowKey="date"
              pagination={{ pageSize: 10, showSizeChanger: true }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: '品类分析',
      children: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CategoryPieChart />
            <div className="bg-white rounded-2xl p-5 shadow-card">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">品类销售额排行</h3>
                <p className="text-sm text-gray-500 mt-1">各品类销售贡献排名</p>
              </div>
              <ReactECharts
                option={categoryRankChartOption}
                style={{ height: 320, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-card">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">品类销售明细</h3>
            </div>
            <Table
              columns={categoryDetailColumns}
              dataSource={categoryDetails}
              rowKey="category"
              pagination={false}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'inventory',
      label: '库存分析',
      children: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="当前库存总值"
              value={Math.round(inventoryKpi.totalInventoryValue)}
              trend={5.2}
              trendUp={false}
              icon={Warehouse}
              color="primary"
              prefix="¥"
            />
            <KpiCard
              title="库存周转天数"
              value={Math.round(inventoryKpi.inventoryTurnoverDays * 10)}
              trend={3.1}
              trendUp
              icon={RotateCcw}
              color="accent"
              suffix="天"
            />
            <KpiCard
              title="滞销商品数"
              value={inventoryKpi.slowMovingItems}
              trend={8.5}
              trendUp={false}
              icon={AlertTriangle}
              color="purple"
              suffix="件"
            />
            <KpiCard
              title="安全库存预警"
              value={inventoryKpi.safetyStockWarnings}
              trend={15.3}
              trendUp={false}
              icon={ShieldAlert}
              color="blue"
              suffix="件"
            />
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-card">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">库存周转趋势</h3>
              <p className="text-sm text-gray-500 mt-1">近期库存周转天数变化</p>
            </div>
            <ReactECharts
              option={inventoryTrendChartOption}
              style={{ height: 320, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">时间范围</label>
            <div className="flex items-center gap-2">
              <Segmented<TimeRange>
                value={timeRange}
                onChange={(v) => {
                  setTimeRange(v);
                  if (v !== 'custom') setCustomDateRange(null);
                }}
                options={[
                  { label: '今日', value: 'today' },
                  { label: '本周', value: 'week' },
                  { label: '本月', value: 'month' },
                  { label: '自定义', value: 'custom' },
                ]}
              />
              {timeRange === 'custom' && (
                <RangePicker
                  value={customDateRange}
                  onChange={(dates) => setCustomDateRange(dates as [Dayjs, Dayjs])}
                />
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">门店选择</label>
            <Select
              mode="multiple"
              placeholder="请选择门店"
              value={selectedStores}
              onChange={setSelectedStores}
              style={{ minWidth: 240 }}
              options={storesData.map((s) => ({ label: s.name, value: s.id }))}
              allowClear
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">商品品类</label>
            <Select
              mode="multiple"
              placeholder="请选择品类"
              value={selectedCategories}
              onChange={setSelectedCategories}
              style={{ minWidth: 240 }}
              options={CATEGORIES.map((c) => ({ label: c, value: c }))}
              allowClear
            />
          </div>

          <Button
            type="primary"
            icon={<Search className="w-4 h-4" />}
            onClick={handleSearch}
            loading={loading}
            size="large"
          >
            查询
          </Button>
        </div>
      </div>

      <Spin spinning={loading}>
        <Tabs defaultActiveKey="sales" items={tabItems} size="large" />
      </Spin>
    </div>
  );
}
