import { useState, useMemo } from 'react';
import {
  DatePicker,
  Select,
  Radio,
  Button,
  Divider,
  Card,
  Row,
  Col,
  Statistic,
  Spin,
  App as AntdApp,
} from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
  FileText,
  Download,
  Store,
  DollarSign,
  ShoppingCart,
  Users,
  Receipt,
  TrendingUp,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useReportsStore } from '@/store/reports.store';
import CategoryPieChart from '@/components/charts/CategoryPieChart';
import { formatCurrency, formatNumber } from '@/utils/format';
import type { MonthlyReportData } from '@/utils/pdf';
import storesData from '@/mock/stores.json';

const { MonthPicker } = DatePicker;

type ReportType = 'standard' | 'detailed';

export default function ReportExport() {
  const { message } = AntdApp.useApp();
  const { exportPDF } = useReportsStore();
  const [loading, setLoading] = useState(false);
  const [reportMonth, setReportMonth] = useState<Dayjs>(dayjs().subtract(1, 'month'));
  const [selectedStores, setSelectedStores] = useState<string[]>([storesData[0].id]);
  const [reportType, setReportType] = useState<ReportType>('standard');

  const storeNames = useMemo(
    () =>
      storesData
        .filter((s) => selectedStores.includes(s.id))
        .map((s) => s.name)
        .join('、') || '全部门店',
    [selectedStores]
  );

  const reportTitle = useMemo(() => {
    const storeName = selectedStores.length === 1
      ? storesData.find((s) => s.id === selectedStores[0])?.name || '智慧生活超市'
      : '智慧生活超市';
    return `${storeName} ${reportMonth.format('YYYY年M月')} 经营分析报告`;
  }, [reportMonth, selectedStores]);

  const reportData = useMemo((): MonthlyReportData => {
    const startDate = reportMonth.startOf('month').format('YYYY-MM-DD');
    const endDate = reportMonth.endOf('month').format('YYYY-MM-DD');

    const totalSales = 980000 + Math.random() * 500000;
    const totalOrders = 12000 + Math.floor(Math.random() * 5000);
    const totalVisitors = 35000 + Math.floor(Math.random() * 10000);
    const averageOrderValue = totalSales / totalOrders;
    const grossMargin = 26 + Math.random() * 5;

    const daysInMonth = reportMonth.daysInMonth();
    const salesTrend = Array.from({ length: daysInMonth }, (_, i) => ({
      date: reportMonth.date(i + 1).format('YYYY-MM-DD'),
      sales: totalSales / daysInMonth * (0.7 + Math.random() * 0.6),
    }));

    const categorySales = [
      { category: '生鲜', amount: totalSales * 0.28, percentage: 28 },
      { category: '食品', amount: totalSales * 0.25, percentage: 25 },
      { category: '日用品', amount: totalSales * 0.18, percentage: 18 },
      { category: '饮料', amount: totalSales * 0.15, percentage: 15 },
      { category: '冷冻', amount: totalSales * 0.09, percentage: 9 },
      { category: '调味品', amount: totalSales * 0.05, percentage: 5 },
    ];

    const summary = `本月门店整体经营态势良好，总销售额达到${formatCurrency(totalSales)}，共完成${formatNumber(totalOrders)}笔订单，接待访客${formatNumber(totalVisitors)}人次，客单价为${formatCurrency(averageOrderValue)}，综合毛利率保持在${grossMargin.toFixed(1)}%的健康水平。生鲜和食品品类贡献了超过半数的销售额，饮料品类在促销活动带动下增长明显。`;

    return {
      title: reportTitle,
      startDate,
      endDate,
      kpis: {
        totalSales: Math.round(totalSales * 100) / 100,
        totalOrders,
        totalVisitors,
        averageOrderValue: Math.round(averageOrderValue * 100) / 100,
        grossMargin: Math.round(grossMargin * 100) / 100,
      },
      salesTrend,
      categorySales,
      summary,
    };
  }, [reportMonth, reportTitle]);

  const salesTrendChartOption: EChartsOption = useMemo(
    () => ({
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
        data: reportData.salesTrend.map((s) => dayjs(s.date).format('DD')),
        boundaryGap: false,
        axisLine: { lineStyle: { color: '#E4E7EB' } },
        axisLabel: {
          color: '#7B8794',
          fontSize: 10,
          interval: Math.floor(reportData.salesTrend.length / 10),
        },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        name: '元',
        nameTextStyle: { color: '#7B8794', fontSize: 10 },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#7B8794',
          fontSize: 10,
          formatter: (v: number) =>
            v >= 10000 ? (v / 10000).toFixed(0) + '万' : v.toString(),
        },
        splitLine: { lineStyle: { color: '#F5F7FA', type: 'dashed' } },
      },
      series: [
        {
          type: 'line',
          data: reportData.salesTrend.map((s) => s.sales),
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          showSymbol: false,
          lineStyle: { color: '#0F5132', width: 2.5 },
          itemStyle: { color: '#0F5132' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#0F513230' },
                { offset: 1, color: '#0F513200' },
              ],
            },
          },
        },
      ],
    }),
    [reportData.salesTrend]
  );

  const handleExportPDF = async () => {
    setLoading(true);
    try {
      await exportPDF(reportData);
      message.success('报告导出成功！');
    } catch {
      message.error('报告导出失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const suggestions = useMemo(
    () => [
      '继续加强生鲜品类的供应链管理，保持新鲜度和价格竞争力',
      '针对饮料品类的增长趋势，可在夏季增加冷柜陈列位，推出组合促销',
      '关注日用品和调味品的动销情况，优化库存结构，减少滞销品占用',
      '建议在下月开展会员专属活动，提升复购率和客单价',
    ],
    []
  );

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">报告月份</label>
            <MonthPicker
              value={reportMonth}
              onChange={(date) => date && setReportMonth(date)}
              size="large"
              style={{ minWidth: 180 }}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">门店选择</label>
            <Select
              mode="multiple"
              placeholder="请选择门店"
              value={selectedStores}
              onChange={setSelectedStores}
              size="large"
              style={{ minWidth: 320 }}
              options={storesData
                .filter((s) => s.status === 'open')
                .map((s) => ({ label: s.name, value: s.id }))}
              maxTagCount={2}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">报告类型</label>
            <Radio.Group
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              size="large"
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="standard">标准版</Radio.Button>
              <Radio.Button value="detailed">详细版</Radio.Button>
            </Radio.Group>
          </div>

          <div className="flex-1" />

          <Button
            type="primary"
            size="large"
            icon={<Download className="w-5 h-5" />}
            onClick={handleExportPDF}
            loading={loading}
            className="h-10 px-8 text-base font-medium"
          >
            导出PDF
          </Button>
        </div>
      </div>

      <Spin spinning={loading} tip="正在生成报告...">
        <Card
          className="shadow-card"
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 0 }}
        >
          <div className="p-10 bg-gradient-to-b from-gray-50 to-white min-h-[1100px]">
            <div className="text-center py-8">
              <FileText className="w-16 h-16 text-primary-500 mx-auto mb-4" />
              <h1 className="text-4xl font-bold text-gray-900 tracking-wide mb-3">
                {reportTitle}
              </h1>
              <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Store className="w-4 h-4" />
                  {storeNames}
                </span>
                <span>生成日期：{dayjs().format('YYYY年M月D日')}</span>
                <span>统计范围：{dayjs(reportData.startDate).format('M月D日')} - {dayjs(reportData.endDate).format('M月D日')}</span>
              </div>
            </div>

            <Divider className="my-6" />

            <div className="mb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-primary-500" />
                核心指标摘要
              </h2>
            </div>
            <Row gutter={[20, 20]} className="mb-8">
              <Col xs={12} sm={12} md={6}>
                <Card className="bg-gradient-to-br from-primary-50 to-white border-0 shadow-sm" style={{ borderRadius: 12 }}>
                  <Statistic
                    title={<span className="text-gray-600">总销售额</span>}
                    value={reportData.kpis.totalSales}
                    precision={2}
                    prefix={<DollarSign className="w-5 h-5 text-primary-500" />}
                    formatter={(v) => `¥${Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    valueStyle={{ color: '#0F5132', fontWeight: 700, fontSize: 24 }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={12} md={6}>
                <Card className="bg-gradient-to-br from-accent-50 to-white border-0 shadow-sm" style={{ borderRadius: 12 }}>
                  <Statistic
                    title={<span className="text-gray-600">订单总数</span>}
                    value={reportData.kpis.totalOrders}
                    prefix={<ShoppingCart className="w-5 h-5 text-accent-500" />}
                    suffix="单"
                    valueStyle={{ color: '#FF6B35', fontWeight: 700, fontSize: 24 }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={12} md={6}>
                <Card className="bg-gradient-to-br from-blue-50 to-white border-0 shadow-sm" style={{ borderRadius: 12 }}>
                  <Statistic
                    title={<span className="text-gray-600">访客总数</span>}
                    value={reportData.kpis.totalVisitors}
                    prefix={<Users className="w-5 h-5 text-blue-500" />}
                    suffix="人"
                    valueStyle={{ color: '#3B82F6', fontWeight: 700, fontSize: 24 }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={12} md={6}>
                <Card className="bg-gradient-to-br from-purple-50 to-white border-0 shadow-sm" style={{ borderRadius: 12 }}>
                  <Statistic
                    title={<span className="text-gray-600">客单价</span>}
                    value={reportData.kpis.averageOrderValue}
                    precision={2}
                    prefix={<Receipt className="w-5 h-5 text-purple-500" />}
                    formatter={(v) => `¥${Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    valueStyle={{ color: '#8B5CF6', fontWeight: 700, fontSize: 24 }}
                  />
                </Card>
              </Col>
            </Row>

            <Divider className="my-6" />

            <div className="mb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-primary-500" />
                销售趋势分析
              </h2>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100 mb-8">
              <ReactECharts
                option={salesTrendChartOption}
                style={{ height: 280, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>

            <Divider className="my-6" />

            <div className="mb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                <FileText className="w-6 h-6 text-primary-500" />
                品类销售占比
              </h2>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100 mb-8">
              <CategoryPieChart />
            </div>

            <Divider className="my-6" />

            <div className="mb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                <FileText className="w-6 h-6 text-primary-500" />
                经营分析摘要
              </h2>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 border-l-4 border-primary-500 mb-8">
              <p className="text-gray-700 leading-relaxed text-base mb-4">
                {reportData.summary}
              </p>
              <p className="text-gray-700 leading-relaxed text-base">
                从月度数据来看，门店运营效率稳步提升，客流转化效果良好。毛利率维持在行业平均水平之上，成本管控有效。建议下月重点关注高毛利品类的陈列优化和促销资源倾斜，进一步提升整体盈利能力。
              </p>
            </div>

            <Divider className="my-6" />

            <div className="mb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                <Lightbulb className="w-6 h-6 text-yellow-500" />
                问题与建议
              </h2>
            </div>
            <div className="space-y-3 mb-8">
              {suggestions.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100"
                >
                  <AlertCircle className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700 leading-relaxed">{s}</span>
                </div>
              ))}
            </div>

            {reportType === 'detailed' && (
              <>
                <Divider className="my-6" />
                <div className="mb-2">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                    <FileText className="w-6 h-6 text-primary-500" />
                    品类销售明细
                  </h2>
                </div>
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">品类</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">销售额</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">占比</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.categorySales.map((item) => (
                        <tr key={item.category} className="border-t border-gray-100">
                          <td className="px-4 py-3 text-sm text-gray-900">{item.category}</td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900">
                            {formatCurrency(item.amount)}
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900">
                            {item.percentage.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <div className="mt-12 pt-6 border-t border-gray-200 text-center text-sm text-gray-400">
              — 报告结束 —
            </div>
          </div>
        </Card>
      </Spin>
    </div>
  );
}
