import { useState, useMemo } from 'react';
import { Select, Segmented, Table, Progress, Card } from 'antd';
import type { TableColumnsType } from 'antd';
import {
  AlertTriangle,
  Users,
  Activity,
  Clock,
  MapPin,
} from 'lucide-react';
import HeatmapFloorPlan from '@/components/charts/HeatmapFloorPlan';
import KpiCard from '@/components/cards/KpiCard';
import storesData from '@/mock/stores.json';
import heatmapData from '@/mock/heatmap.json';
import type { HeatmapData, EmployeePosition } from '@/types';

type TimeMode = 'realtime' | 'today' | 'week';

interface ShelfReplenishmentItem {
  key: string;
  shelfName: string;
  category: string;
  urgency: number;
  lowStockCount: number;
  suggestTime: string;
}

export default function HeatmapView() {
  const [selectedStore, setSelectedStore] = useState<string>(storesData[0].id);
  const [timeMode, setTimeMode] = useState<TimeMode>('realtime');

  const data = heatmapData as HeatmapData & { employees: EmployeePosition[] };

  const urgentShelves = useMemo(
    () => data.zones.filter((z) => z.lowStockCount > 0).length,
    [data.zones]
  );

  const avgUrgency = useMemo(() => {
    const total = data.zones.reduce((sum, z) => sum + z.heatLevel, 0);
    return Math.round(total / data.zones.length);
  }, [data.zones]);

  const busyEmployees = useMemo(
    () => data.employees.filter((e) => e.status === 'busy').length,
    [data.employees]
  );

  const busyRatio = useMemo(() => {
    if (data.employees.length === 0) return 0;
    return Math.round((busyEmployees / data.employees.length) * 100);
  }, [data.employees, busyEmployees]);

  const shelfData: ShelfReplenishmentItem[] = useMemo(
    () =>
      data.zones
        .filter((z) => z.productCount > 0)
        .map((z) => ({
          key: z.id,
          shelfName: z.name,
          category: z.category,
          urgency: z.heatLevel,
          lowStockCount: z.lowStockCount,
          suggestTime:
            z.heatLevel >= 80
              ? '立即补货'
              : z.heatLevel >= 50
              ? '2小时内'
              : z.heatLevel >= 30
              ? '今日内'
              : '明日计划',
        }))
        .sort((a, b) => b.urgency - a.urgency),
    [data.zones]
  );

  const columns: TableColumnsType<ShelfReplenishmentItem> = [
    {
      title: '货架名称',
      dataIndex: 'shelfName',
      key: 'shelfName',
      width: 140,
      render: (v, record) => (
        <span className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="font-medium text-gray-900">{v}</span>
          <span className="text-xs text-gray-400">({record.key})</span>
        </span>
      ),
    },
    {
      title: '品类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (v) => (
        <span className="inline-block px-2.5 py-1 bg-gray-100 rounded-full text-xs text-gray-700 font-medium">
          {v}
        </span>
      ),
    },
    {
      title: '紧急度',
      dataIndex: 'urgency',
      key: 'urgency',
      width: 200,
      sorter: (a, b) => a.urgency - b.urgency,
      render: (v: number) => {
        const status = v >= 70 ? 'exception' : v >= 40 ? 'active' : 'normal';
        return (
          <Progress
            percent={v}
            status={status}
            size="small"
            strokeColor={
              v >= 70 ? '#EF4444' : v >= 40 ? '#EAB308' : '#22C55E'
            }
            format={(p) => `${p}%`}
          />
        );
      },
    },
    {
      title: '低库存商品数',
      dataIndex: 'lowStockCount',
      key: 'lowStockCount',
      width: 140,
      sorter: (a, b) => a.lowStockCount - b.lowStockCount,
      render: (v) => (
        <span
          className={`font-semibold ${
            v > 3 ? 'text-red-600' : v > 0 ? 'text-yellow-600' : 'text-green-600'
          }`}
        >
          {v} 件
        </span>
      ),
    },
    {
      title: '建议补货时间',
      dataIndex: 'suggestTime',
      key: 'suggestTime',
      width: 140,
      render: (v) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
            v === '立即补货'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : v === '2小时内'
              ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
              : v === '今日内'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}
        >
          <Clock className="w-3 h-3" />
          {v}
        </span>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">门店选择</label>
            <Select
              value={selectedStore}
              onChange={setSelectedStore}
              style={{ minWidth: 280 }}
              size="large"
              options={storesData
                .filter((s) => s.status === 'open')
                .map((s) => ({ label: s.name, value: s.id }))}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">时间选择</label>
            <Segmented<TimeMode>
              value={timeMode}
              onChange={setTimeMode}
              size="large"
              options={[
                { label: '实时', value: 'realtime' },
                { label: '今日', value: 'today' },
                { label: '本周', value: 'week' },
              ]}
            />
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-green-500 animate-pulse" />
              <span>数据实时同步中</span>
            </div>
            <span>|</span>
            <span>更新时间：{new Date().toLocaleTimeString('zh-CN')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="急需补货货架"
          value={urgentShelves}
          trend={15}
          trendUp={false}
          icon={AlertTriangle}
          color="accent"
          suffix="个"
        />
        <KpiCard
          title="平均补货紧急度"
          value={avgUrgency}
          trend={5}
          trendUp={false}
          icon={Activity}
          color="primary"
          suffix="%"
        />
        <KpiCard
          title="当前在岗员工"
          value={data.employees.length}
          icon={Users}
          color="blue"
          suffix="人"
        />
        <KpiCard
          title="忙碌员工占比"
          value={busyRatio}
          trend={10}
          trendUp
          icon={Clock}
          color="purple"
          suffix="%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          className="shadow-card"
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 0 }}
          title={
            <div>
              <h3 className="text-lg font-semibold text-gray-900">货架补货热力图</h3>
              <p className="text-sm text-gray-500 mt-1">实时显示各区域库存紧迫程度</p>
            </div>
          }
          extra={
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-green-400/50 border border-green-500"></span>
                <span className="text-gray-600">充足</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-yellow-400/60 border border-yellow-500"></span>
                <span className="text-gray-600">偏低</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-red-400/70 border border-red-500"></span>
                <span className="text-gray-600">紧急</span>
              </div>
            </div>
          }
        >
          <div className="p-1">
            <HeatmapFloorPlan />
          </div>
        </Card>

        <Card
          className="shadow-card"
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 0 }}
          title={
            <div>
              <h3 className="text-lg font-semibold text-gray-900">员工忙闲分布图</h3>
              <p className="text-sm text-gray-500 mt-1">实时显示员工位置与工作状态</p>
            </div>
          }
          extra={
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                <span className="text-gray-600">空闲</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                <span className="text-gray-600">正常</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="text-gray-600">忙碌</span>
              </div>
            </div>
          }
        >
          <div className="p-5">
            <div className="relative overflow-hidden">
              <svg
                viewBox="0 0 580 360"
                className="w-full h-auto bg-gray-50 rounded-xl border border-gray-200"
                style={{ minHeight: 360 }}
              >
                <defs>
                  <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E5E7EB" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="580" height="360" fill="url(#grid2)" rx="12" />

                <rect
                  x="20"
                  y="20"
                  width="540"
                  height="320"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  rx="8"
                />

                {data.zones.map((zone) => (
                  <g key={zone.id}>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.width}
                      height={zone.height}
                      rx="6"
                      fill="#F9FAFB"
                      stroke="#E5E7EB"
                      strokeWidth="1.5"
                    />
                    <text
                      x={zone.x + zone.width / 2}
                      y={zone.y + zone.height / 2 - 4}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#6B7280"
                      fontWeight="500"
                    >
                      {zone.name}
                    </text>
                    <text
                      x={zone.x + zone.width / 2}
                      y={zone.y + zone.height / 2 + 12}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#9CA3AF"
                    >
                      {zone.category}
                    </text>
                  </g>
                ))}

                {data.employees.map((emp) => {
                  const color =
                    emp.status === 'busy'
                      ? '#EF4444'
                      : emp.status === 'idle'
                      ? '#22C55E'
                      : '#3B82F6';
                  const label =
                    emp.status === 'busy'
                      ? '忙碌'
                      : emp.status === 'idle'
                      ? '空闲'
                      : '正常';
                  return (
                    <g key={emp.employeeId} style={{ cursor: 'pointer' }}>
                      <circle
                        cx={emp.x}
                        cy={emp.y}
                        r="18"
                        fill="white"
                        stroke={color}
                        strokeWidth="3"
                      />
                      <circle
                        cx={emp.x}
                        cy={emp.y}
                        r="14"
                        fill={color}
                        fillOpacity="0.15"
                      />
                      <text
                        x={emp.x}
                        y={emp.y + 5}
                        textAnchor="middle"
                        fontSize="12"
                        fill={color}
                        fontWeight="700"
                        style={{ pointerEvents: 'none' }}
                      >
                        {emp.employeeName.charAt(0)}
                      </text>
                      <text
                        x={emp.x}
                        y={emp.y - 25}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#374151"
                        fontWeight="500"
                        style={{ pointerEvents: 'none' }}
                      >
                        {emp.employeeName}
                      </text>
                      <text
                        x={emp.x}
                        y={emp.y + 35}
                        textAnchor="middle"
                        fontSize="9"
                        fill={color}
                        fontWeight="600"
                        style={{ pointerEvents: 'none' }}
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {data.employees.filter((e) => e.status === 'idle').length}
                  </div>
                  <div className="text-xs text-green-600 mt-1">空闲</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {data.employees.filter((e) => e.status === 'rest').length}
                  </div>
                  <div className="text-xs text-blue-600 mt-1">正常</div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{busyEmployees}</div>
                  <div className="text-xs text-red-600 mt-1">忙碌</div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">货架补货明细表</h3>
            <p className="text-sm text-gray-500 mt-1">按紧急度排序，优先处理高紧急度货架</p>
          </div>
          <div className="text-sm text-gray-500">
            共 <span className="font-semibold text-gray-900">{shelfData.length}</span> 个货架区域
          </div>
        </div>
        <Table
          columns={columns}
          dataSource={shelfData}
          rowKey="key"
          pagination={{ pageSize: 8, showSizeChanger: true }}
        />
      </div>
    </div>
  );
}
