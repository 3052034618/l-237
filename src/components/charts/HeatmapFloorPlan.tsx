import { useState } from 'react';
import { User, Clock } from 'lucide-react';

interface ShelfData {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  replenishmentUrgency: number;
  category: string;
  stockCount: number;
}

interface EmployeeData {
  id: string;
  name: string;
  x: number;
  y: number;
  busyLevel: 'idle' | 'normal' | 'busy';
  role: string;
  currentTask?: string;
}

const shelves: ShelfData[] = [
  { id: 'A1', name: 'A1货架', x: 40, y: 50, width: 120, height: 36, replenishmentUrgency: 15, category: '饮料区', stockCount: 285 },
  { id: 'A2', name: 'A2货架', x: 180, y: 50, width: 120, height: 36, replenishmentUrgency: 45, category: '饮料区', stockCount: 156 },
  { id: 'A3', name: 'A3货架', x: 320, y: 50, width: 120, height: 36, replenishmentUrgency: 82, category: '饮料区', stockCount: 32 },
  { id: 'B1', name: 'B1货架', x: 40, y: 116, width: 120, height: 36, replenishmentUrgency: 22, category: '零食区', stockCount: 342 },
  { id: 'B2', name: 'B2货架', x: 180, y: 116, width: 120, height: 36, replenishmentUrgency: 68, category: '零食区', stockCount: 78 },
  { id: 'B3', name: 'B3货架', x: 320, y: 116, width: 120, height: 36, replenishmentUrgency: 35, category: '零食区', stockCount: 189 },
  { id: 'C1', name: 'C1货架', x: 40, y: 182, width: 120, height: 36, replenishmentUrgency: 58, category: '日用品区', stockCount: 98 },
  { id: 'C2', name: 'C2货架', x: 180, y: 182, width: 120, height: 36, replenishmentUrgency: 91, category: '日用品区', stockCount: 15 },
  { id: 'C3', name: 'C3货架', x: 320, y: 182, width: 120, height: 36, replenishmentUrgency: 10, category: '日用品区', stockCount: 456 },
  { id: 'D1', name: 'D1冷柜', x: 40, y: 248, width: 180, height: 48, replenishmentUrgency: 75, category: '生鲜区', stockCount: 45 },
  { id: 'D2', name: 'D2冷柜', x: 240, y: 248, width: 180, height: 48, replenishmentUrgency: 28, category: '生鲜区', stockCount: 168 },
];

const employees: EmployeeData[] = [
  { id: 'E001', name: '李小红', x: 90, y: 90, busyLevel: 'busy', role: '理货员', currentTask: '补货作业' },
  { id: 'E002', name: '王大明', x: 250, y: 155, busyLevel: 'normal', role: '收银员', currentTask: '巡视中' },
  { id: 'E003', name: '张丽华', x: 400, y: 100, busyLevel: 'idle', role: '导购员', currentTask: '待命' },
  { id: 'E004', name: '陈志远', x: 140, y: 270, busyLevel: 'busy', role: '生鲜主管', currentTask: '冷链检查' },
];

const getUrgencyColor = (urgency: number): string => {
  if (urgency <= 33) {
    const alpha = 0.3 + (urgency / 33) * 0.2;
    return `rgba(34, 197, 94, ${alpha})`;
  } else if (urgency <= 66) {
    const alpha = 0.4 + ((urgency - 33) / 33) * 0.3;
    return `rgba(234, 179, 8, ${alpha})`;
  } else {
    const alpha = 0.5 + ((urgency - 66) / 34) * 0.3;
    return `rgba(239, 68, 68, ${alpha})`;
  }
};

const getUrgencyBorder = (urgency: number): string => {
  if (urgency <= 33) return '#22C55E';
  if (urgency <= 66) return '#EAB308';
  return '#EF4444';
};

const getBusyColor = (level: EmployeeData['busyLevel']): string => {
  switch (level) {
    case 'idle':
      return '#22C55E';
    case 'normal':
      return '#3B82F6';
    case 'busy':
      return '#EF4444';
  }
};

const getBusyLabel = (level: EmployeeData['busyLevel']): string => {
  switch (level) {
    case 'idle':
      return '空闲';
    case 'normal':
      return '正常';
    case 'busy':
      return '忙碌';
  }
};

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  content: React.ReactNode;
}

export default function HeatmapFloorPlan() {
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: null });

  const handleMouseEnter = (e: React.MouseEvent, content: React.ReactNode) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.closest('div')?.getBoundingClientRect();
    if (parentRect) {
      setTooltip({
        visible: true,
        x: rect.left - parentRect.left + rect.width / 2,
        y: rect.top - parentRect.top - 8,
        content,
      });
    }
  };

  const handleMouseLeave = () => {
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-card h-full animate-fade-in-up">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">门店平面图热力图</h3>
          <p className="text-sm text-gray-500 mt-1">实时库存状态与员工分布</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-green-400/50 border border-green-500"></span>
            <span className="text-gray-600">充足</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-yellow-400/60 border border-yellow-500"></span>
            <span className="text-gray-600">预警</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-400/70 border border-red-500"></span>
            <span className="text-gray-600">紧急</span>
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          viewBox="0 0 480 340"
          className="w-full h-auto bg-gray-50 rounded-xl border border-gray-200"
          style={{ minHeight: 320 }}
        >
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E5E7EB" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="480" height="340" fill="url(#grid)" rx="12" />

          <rect
            x="20"
            y="30"
            width="440"
            height="280"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="6 4"
            rx="8"
          />

          <g>
            <rect x="420" y="30" width="40" height="50" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.5" rx="4" />
            <text x="440" y="52" textAnchor="middle" fontSize="10" fill="#1E40AF" fontWeight="600">入口</text>
            <text x="440" y="66" textAnchor="middle" fontSize="8" fill="#3B82F6">→</text>
          </g>

          <g>
            <rect x="420" y="260" width="40" height="50" fill="#DCFCE7" stroke="#4ADE80" strokeWidth="1.5" rx="4" />
            <text x="440" y="282" textAnchor="middle" fontSize="10" fill="#166534" fontWeight="600">收银台</text>
            <text x="440" y="296" textAnchor="middle" fontSize="8" fill="#22C55E">3台</text>
          </g>

          {shelves.map((shelf) => (
            <g
              key={shelf.id}
              onMouseEnter={(e) =>
                handleMouseEnter(e as unknown as React.MouseEvent, (
                  <div className="p-2 min-w-[160px]">
                    <p className="font-semibold text-gray-900 text-sm">{shelf.name} - {shelf.category}</p>
                    <div className="mt-1.5 space-y-1 text-xs">
                      <p className="text-gray-600">库存数量：<span className="font-medium text-gray-900">{shelf.stockCount} 件</span></p>
                      <p className="text-gray-600">补货紧迫度：
                        <span className={`font-medium ${shelf.replenishmentUrgency <= 33 ? 'text-green-600' : shelf.replenishmentUrgency <= 66 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {' '}{shelf.replenishmentUrgency}%
                        </span>
                      </p>
                    </div>
                  </div>
                ))
              }
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={shelf.x}
                y={shelf.y}
                width={shelf.width}
                height={shelf.height}
                rx="6"
                fill={getUrgencyColor(shelf.replenishmentUrgency)}
                stroke={getUrgencyBorder(shelf.replenishmentUrgency)}
                strokeWidth="2"
                className="transition-all duration-200 hover:stroke-[3px]"
              />
              <text
                x={shelf.x + shelf.width / 2}
                y={shelf.y + shelf.height / 2 + 4}
                textAnchor="middle"
                fontSize="11"
                fill="#1F2933"
                fontWeight="600"
                style={{ pointerEvents: 'none' }}
              >
                {shelf.id}
              </text>
            </g>
          ))}

          {employees.map((emp) => (
            <g
              key={emp.id}
              onMouseEnter={(e) =>
                handleMouseEnter(e as unknown as React.MouseEvent, (
                  <div className="p-2 min-w-[140px]">
                    <p className="font-semibold text-gray-900 text-sm">{emp.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{emp.role}</p>
                    <div className="mt-1.5 space-y-1 text-xs">
                      <p className="text-gray-600">状态：
                        <span className={`font-medium ${emp.busyLevel === 'idle' ? 'text-green-600' : emp.busyLevel === 'normal' ? 'text-blue-600' : 'text-red-600'}`}>
                          {' '}{getBusyLabel(emp.busyLevel)}
                        </span>
                      </p>
                      {emp.currentTask && (
                        <p className="text-gray-600">任务：<span className="font-medium text-gray-900">{emp.currentTask}</span></p>
                      )}
                    </div>
                  </div>
                ))
              }
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={emp.x}
                cy={emp.y}
                r="16"
                fill="white"
                stroke={getBusyColor(emp.busyLevel)}
                strokeWidth="3"
                className="transition-all duration-200"
              />
              <circle
                cx={emp.x}
                cy={emp.y}
                r="13"
                fill={getBusyColor(emp.busyLevel)}
                fillOpacity="0.15"
              />
              <text
                x={emp.x}
                y={emp.y + 4}
                textAnchor="middle"
                fontSize="11"
                fill={getBusyColor(emp.busyLevel)}
                fontWeight="700"
                style={{ pointerEvents: 'none' }}
              >
                {emp.name.charAt(0)}
              </text>
            </g>
          ))}
        </svg>

        {tooltip.visible && (
          <div
            className="absolute z-10 bg-white rounded-lg shadow-lg border border-gray-200 pointer-events-none animate-fade-in"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translate(-50%, -100%)',
            }}
          >
            {tooltip.content}
            <div
              className="absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-gray-200 rotate-45"
              style={{ bottom: -6 }}
            />
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            在岗员工：<span className="font-medium text-gray-700">{employees.length} 人</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            更新时间：<span className="font-medium text-gray-700">{new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
