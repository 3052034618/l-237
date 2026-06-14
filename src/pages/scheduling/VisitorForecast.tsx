import { useState, useEffect, useMemo } from 'react';
import {
  DatePicker,
  Select,
  Card,
  Table,
  Row,
  Col,
  Tag,
  Empty,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import ReactECharts from 'echarts-for-react';
import {
  Users,
  TrendingUp,
  TrendingDown,
  Clock,
  UserCheck,
  CalendarRange,
  Store,
  BarChart3,
  AlertCircle,
} from 'lucide-react';
import { useSchedulingStore } from '@/store/scheduling.store';
import KpiCard from '@/components/cards/KpiCard';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function VisitorForecast() {
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [storeId, setStoreId] = useState<string>('store001');

  const { visitorForecast, fetchVisitorForecast } = useSchedulingStore();

  useEffect(() => {
    fetchVisitorForecast();
  }, [fetchVisitorForecast]);

  const stats = useMemo(() => {
    const todayForecast = visitorForecast.find((v) => dayjs(v.date).isSame(dayjs('2024-01-15'), 'day'));
    const lastWeekSameDay = visitorForecast.find((v) =>
      dayjs(v.date).isSame(dayjs('2024-01-15').subtract(7, 'day'), 'day')
    );

    const todayValue = todayForecast?.forecast || 0;
    const lastWeekValue = lastWeekSameDay?.actual || lastWeekSameDay?.forecast || 0;
    const diffPercent =
      lastWeekValue > 0 ? Math.round(((todayValue - lastWeekValue) / lastWeekValue) * 100) : 0;

    const peakData = visitorForecast.reduce(
      (max, v) => (v.forecast > max.forecast ? v : max),
      { forecast: 0, date: '' }
    );

    const avgPerDay =
      visitorForecast.length > 0
        ? Math.round(
            visitorForecast.reduce((sum, v) => sum + (v.actual || v.forecast), 0) / visitorForecast.length
          )
        : 0;

    const suggestedStaff = Math.ceil(todayValue / 120);

    return {
      todayForecast: todayValue,
      diffPercent,
      peakDate: peakData.date,
      peakValue: peakData.forecast,
      avgPerDay,
      suggestedStaff,
    };
  }, [visitorForecast]);

  const chartOption = useMemo(() => {
    const dates = visitorForecast.map((v) => dayjs(v.date).format('MM-DD'));
    const actualData = visitorForecast.map((v) => v.actual ?? null);
    const forecastData = visitorForecast.map((v) => v.forecast);

    return {
      grid: {
        left: 50,
        right: 30,
        top: 60,
        bottom: 50,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E4E7EB',
        borderWidth: 1,
        textStyle: {
          color: '#323F4B',
        },
        formatter: (params: unknown[]) => {
          const p = params as { axisValue: string; seriesName: string; value: number | null }[];
          const date = p[0]?.axisValue || '';
          let html = `<div style="padding: 4px 8px;"><div style="font-weight: 600; margin-bottom: 8px;">${date}</div>`;
          p.forEach((item) => {
            if (item.value !== null && item.value !== undefined) {
              const color = item.seriesName === '历史客流' ? '#3B82F6' : '#FF6B35';
              html += `<div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
                <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${color};"></span>
                <span>${item.seriesName}：</span>
                <span style="font-weight: 600;">${item.value.toLocaleString()} 人</span>
              </div>`;
            }
          });
          html += '</div>';
          return html;
        },
      },
      legend: {
        data: ['历史客流', '预测客流'],
        top: 10,
        right: 10,
        icon: 'roundRect',
      },
      xAxis: {
        type: 'category',
        data: dates,
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: '#E4E7EB',
          },
        },
        axisLabel: {
          color: '#7B8794',
          fontSize: 12,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        name: '人数',
        nameTextStyle: {
          color: '#7B8794',
          fontSize: 12,
        },
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: '#7B8794',
          fontSize: 12,
        },
        splitLine: {
          lineStyle: {
            color: '#F5F7FA',
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name: '历史客流',
          type: 'line',
          data: actualData,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          connectNulls: false,
          lineStyle: {
            color: '#3B82F6',
            width: 3,
          },
          itemStyle: {
            color: '#3B82F6',
            borderWidth: 2,
            borderColor: '#fff',
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#3B82F630' },
                { offset: 1, color: '#3B82F600' },
              ],
            },
          },
          emphasis: {
            focus: 'series',
          },
        },
        {
          name: '预测客流',
          type: 'line',
          data: forecastData,
          smooth: true,
          symbol: 'diamond',
          symbolSize: 8,
          lineStyle: {
            color: '#FF6B35',
            width: 3,
            type: 'dashed',
          },
          itemStyle: {
            color: '#FF6B35',
            borderWidth: 2,
            borderColor: '#fff',
          },
          emphasis: {
            focus: 'series',
          },
        },
      ],
    };
  }, [visitorForecast]);

  const tableColumns: ColumnsType<(typeof visitorForecast)[number]> = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 140,
      render: (text: string) => {
        const d = dayjs(text);
        const isToday = d.isSame(dayjs('2024-01-15'), 'day');
        return (
          <div className="flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-gray-400" />
            <span>
              {d.format('MM-DD')}
              <span className="text-gray-400 text-xs ml-1">
                ({['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.day()]})
              </span>
            </span>
            {isToday && <Tag color="blue">今日</Tag>}
          </div>
        );
      },
    },
    {
      title: '历史客流',
      dataIndex: 'actual',
      key: 'actual',
      width: 140,
      align: 'right',
      render: (value?: number) =>
        value !== undefined ? (
          <div className="flex items-center justify-end gap-2">
            <Users className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-blue-600">{value.toLocaleString()}</span>
          </div>
        ) : (
          <span className="text-gray-400">-</span>
        ),
    },
    {
      title: '预测客流',
      dataIndex: 'forecast',
      key: 'forecast',
      width: 140,
      align: 'right',
      render: (value: number, record) => {
        const diff = record.actual !== undefined ? value - record.actual : 0;
        const diffPercent = record.actual ? Math.round((diff / record.actual) * 100) : 0;
        return (
          <div className="text-right">
            <div className="flex items-center justify-end gap-2">
              <BarChart3 className="w-4 h-4 text-orange-500" />
              <span className="font-semibold text-orange-600">{value.toLocaleString()}</span>
            </div>
            {record.actual !== undefined && (
              <div
                className={`text-xs mt-0.5 flex items-center justify-end gap-0.5 ${
                  diff >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {diff >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {diff >= 0 ? '+' : ''}
                {diffPercent}%
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: '建议排班',
      key: 'suggestion',
      width: 140,
      align: 'center',
      render: (_, record) => {
        const staff = Math.ceil(record.forecast / 120);
        return (
          <div className="flex items-center justify-center gap-1">
            <UserCheck className="w-4 h-4 text-primary-600" />
            <span className="font-medium text-primary-700">{staff} 人</span>
          </div>
        );
      },
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      align: 'center',
      render: (_, record) => {
        if (record.actual === undefined) {
          return <Tag color="orange">预测中</Tag>;
        }
        const diff = record.forecast - record.actual;
        const diffPercent = Math.round((diff / record.actual) * 100);
        if (Math.abs(diffPercent) <= 10) {
          return <Tag color="green">准确</Tag>;
        }
        return <Tag color="warning">偏差{Math.abs(diffPercent)}%</Tag>;
      },
    },
  ];

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      <Card className="!rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-gray-500" />
            <RangePicker
              value={dateRange as any}
              onChange={(dates) => setDateRange(dates as any)}
              size="large"
            />
          </div>

          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-gray-500" />
            <Select
              size="large"
              style={{ width: 160 }}
              value={storeId}
              onChange={setStoreId}
              options={[{ value: 'store001', label: '中心店' }]}
            />
          </div>
        </div>
      </Card>

      <Row gutter={16}>
        <Col xs={24} sm={12} md={6}>
          <KpiCard
            title="今日预计客流"
            value={stats.todayForecast}
            icon={Users}
            color="blue"
            suffix="人"
            trend={Math.abs(stats.diffPercent)}
            trendUp={stats.diffPercent >= 0}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <KpiCard
            title="同比上周"
            value={Math.abs(stats.diffPercent)}
            icon={stats.diffPercent >= 0 ? TrendingUp : TrendingDown}
            color={stats.diffPercent >= 0 ? 'primary' : 'accent'}
            suffix="%"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="!rounded-2xl !shadow-card h-full animate-fade-in-up">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500 mb-2">客流高峰时段</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">
                  {stats.peakDate
                    ? dayjs(stats.peakDate).format('MM-DD')
                    : '-'}
                </p>
                <div className="flex items-center gap-1 mt-3">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-semibold text-orange-600">
                    预计 {stats.peakValue.toLocaleString()} 人
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-orange-500" />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="!rounded-2xl !shadow-card h-full animate-fade-in-up">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500 mb-2">建议排班人数</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">
                  {stats.suggestedStaff}
                  <span className="text-base font-normal text-gray-500 ml-1">人</span>
                </p>
                <div className="flex items-center gap-1 mt-3">
                  <UserCheck className="w-4 h-4 text-primary-500" />
                  <span className="text-sm text-gray-500">日均客流 {stats.avgPerDay} 人</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-6 h-6 text-primary-500" />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        className="!rounded-xl shadow-sm"
        title={
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            客流趋势对比
          </div>
        }
        extra={
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-blue-500 rounded-full inline-block" />
              <span className="text-gray-600">历史客流（实线）</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-0.5 rounded-full inline-block"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #FF6B35, #FF6B35 4px, transparent 4px, transparent 8px)',
                }}
              />
              <span className="text-gray-600">预测客流（虚线）</span>
            </div>
          </div>
        }
      >
        {visitorForecast.length === 0 ? (
          <Empty description="暂无数据" />
        ) : (
          <ReactECharts
            option={chartOption}
            style={{ height: 340, width: '100%' }}
            opts={{ renderer: 'canvas' }}
          />
        )}
      </Card>

      <Card
        className="!rounded-xl shadow-sm flex-1 flex flex-col !min-h-0"
        title={
          <div className="flex items-center gap-2">
            <CalendarRange className="w-5 h-5" />
            每日客流明细
          </div>
        }
      >
        <Table
          columns={tableColumns}
          dataSource={visitorForecast}
          rowKey="date"
          pagination={{
            pageSize: 7,
            showSizeChanger: false,
          }}
        />
      </Card>
    </div>
  );
}
