import { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { Segmented } from 'antd';
import dayjs from 'dayjs';

type MetricType = 'sales' | 'orders' | 'visitors';

const generateMockData = (days: number = 30) => {
  const dates: string[] = [];
  const sales: number[] = [];
  const orders: number[] = [];
  const visitors: number[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day').format('MM-DD');
    dates.push(date);
    sales.push(Math.round(8000 + Math.random() * 12000));
    orders.push(Math.round(120 + Math.random() * 200));
    visitors.push(Math.round(500 + Math.random() * 1000));
  }

  return { dates, sales, orders, visitors };
};

const metricConfig: Record<MetricType, { name: string; unit: string; color: string; data: (d: ReturnType<typeof generateMockData>) => number[] }> = {
  sales: {
    name: '销售额',
    unit: '元',
    color: '#0F5132',
    data: (d) => d.sales,
  },
  orders: {
    name: '订单数',
    unit: '单',
    color: '#FF6B35',
    data: (d) => d.orders,
  },
  visitors: {
    name: '客流量',
    unit: '人',
    color: '#3B82F6',
    data: (d) => d.visitors,
  },
};

export default function SalesTrendChart() {
  const [metric, setMetric] = useState<MetricType>('sales');
  const mockData = useMemo(() => generateMockData(), []);
  const config = metricConfig[metric];

  const option = useMemo(
    () => {
      const currentConfig = metricConfig[metric];
      return ({
      grid: {
        left: 50,
        right: 20,
        top: 40,
        bottom: 40,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E4E7EB',
        borderWidth: 1,
        textStyle: {
          color: '#323F4B',
        },
        formatter: (params: any) => {
          const arr = Array.isArray(params) ? params : [params];
          const data = arr[0];
          return `<div style="padding: 4px 8px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${data.axisValue}</div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${currentConfig.color};"></span>
              <span>${currentConfig.name}：</span>
              <span style="font-weight: 600;">${Number(data.value).toLocaleString()} ${currentConfig.unit}</span>
            </div>
          </div>`;
        },
      },
      xAxis: {
        type: 'category',
        data: mockData.dates,
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: '#E4E7EB',
          },
        },
        axisLabel: {
          color: '#7B8794',
          fontSize: 11,
          interval: Math.floor(mockData.dates.length / 8),
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        name: currentConfig.unit,
        nameTextStyle: {
          color: '#7B8794',
          fontSize: 11,
        },
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: '#7B8794',
          fontSize: 11,
          formatter: (value: number) => {
            if (value >= 10000) {
              return (value / 10000).toFixed(0) + '万';
            }
            return value.toString();
          },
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
          type: 'line',
          data: currentConfig.data(mockData),
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: false,
          lineStyle: {
            color: currentConfig.color,
            width: 3,
          },
          itemStyle: {
            color: currentConfig.color,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: currentConfig.color + '30' },
                { offset: 1, color: currentConfig.color + '00' },
              ],
            },
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              borderWidth: 2,
              borderColor: '#fff',
            },
          },
        },
      ],
    })},
    [metric, mockData]
  );

  return (
    <div className="bg-white rounded-2xl p-5 shadow-card h-full animate-fade-in-up">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">近30天{config.name}趋势</h3>
          <p className="text-sm text-gray-500 mt-1">实时数据监控，洞察销售动态</p>
        </div>
        <Segmented<MetricType>
          value={metric}
          onChange={setMetric}
          options={[
            { label: '销售额', value: 'sales' },
            { label: '订单数', value: 'orders' },
            { label: '客流量', value: 'visitors' },
          ]}
          size="small"
        />
      </div>
      <ReactECharts
        option={option}
        style={{ height: 320, width: '100%' }}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}
