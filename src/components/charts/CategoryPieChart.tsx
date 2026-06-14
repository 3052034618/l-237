import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface CategoryData {
  name: string;
  value: number;
}

const mockData: CategoryData[] = [
  { name: '食品饮料', value: 38500 },
  { name: '生鲜蔬果', value: 28600 },
  { name: '日用百货', value: 21300 },
  { name: '粮油调味', value: 15800 },
  { name: '休闲零食', value: 12400 },
  { name: '其他', value: 8400 },
];

const COLORS = ['#0F5132', '#FF6B35', '#3B82F6', '#8B5CF6', '#06B6D4', '#9CA3AF'];

export default function CategoryPieChart() {
  const total = useMemo(() => mockData.reduce((sum, item) => sum + item.value, 0), []);

  const option: EChartsOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#E4E7EB',
        borderWidth: 1,
        textStyle: {
          color: '#323F4B',
        },
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number; color: string };
          const percent = ((p.value / total) * 100).toFixed(1);
          return `<div style="padding: 4px 8px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${p.name}</div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${p.color};"></span>
              <span>销售额：</span>
              <span style="font-weight: 600;">¥${p.value.toLocaleString()}</span>
            </div>
            <div style="color: #7B8794; margin-top: 4px;">占比：${percent}%</div>
          </div>`;
        },
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 16,
        textStyle: {
          color: '#52606D',
          fontSize: 12,
        },
        formatter: (name: string) => {
          const item = mockData.find((d) => d.name === name);
          if (!item) return name;
          const percent = ((item.value / total) * 100).toFixed(1);
          return `${name}  ${percent}%`;
        },
      },
      color: COLORS,
      series: [
        {
          name: '品类销售',
          type: 'pie',
          radius: ['55%', '75%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 3,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 600,
              formatter: '{b}\n{d}%',
            },
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.2)',
            },
          },
          labelLine: {
            show: false,
          },
          data: mockData.map((item) => ({
            ...item,
            name: item.name,
          })),
        },
      ],
      graphic: [
        {
          type: 'text',
          left: '35%',
          top: '42%',
          style: {
            text: '总销售额',
            textAlign: 'center',
            fill: '#7B8794',
            fontSize: 12,
          },
        },
        {
          type: 'text',
          left: '35%',
          top: '52%',
          style: {
            text: `¥${(total / 10000).toFixed(1)}万`,
            textAlign: 'center',
            fill: '#1F2933',
            fontSize: 20,
            fontWeight: 700,
          },
        },
      ],
    }),
    [total]
  );

  return (
    <div className="bg-white rounded-2xl p-5 shadow-card h-full animate-fade-in-up">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">品类销售占比</h3>
        <p className="text-sm text-gray-500 mt-1">各品类贡献度分析</p>
      </div>
      <ReactECharts
        option={option}
        style={{ height: 320, width: '100%' }}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}
