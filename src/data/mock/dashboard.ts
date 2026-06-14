import type { AlertItem } from '../../types';

export const mockSummary = {
  todaySales: 28650.5,
  todayOrders: 342,
  todayVisitors: 856,
  grossMargin: 28.6,
  lowStockAlerts: 12,
  pendingApprovals: 5,
};

export const mockHeatmapData = {
  shelves: [
    { id: 's001', name: '生鲜区', category: '生鲜', x: 0, y: 0, width: 200, height: 150, heatLevel: 85, urgency: 'high', productCount: 45, lowStockCount: 3 },
    { id: 's002', name: '食品区', category: '食品', x: 210, y: 0, width: 180, height: 150, heatLevel: 65, urgency: 'medium', productCount: 80, lowStockCount: 2 },
    { id: 's003', name: '日用品区', category: '日用品', x: 400, y: 0, width: 180, height: 150, heatLevel: 45, urgency: 'low', productCount: 120, lowStockCount: 1 },
    { id: 's004', name: '饮料区', category: '饮料', x: 0, y: 160, width: 200, height: 120, heatLevel: 72, urgency: 'medium', productCount: 60, lowStockCount: 4 },
    { id: 's005', name: '冷冻区', category: '冷冻', x: 210, y: 160, width: 180, height: 120, heatLevel: 35, urgency: 'low', productCount: 40, lowStockCount: 1 },
    { id: 's006', name: '调味品区', category: '调味品', x: 400, y: 160, width: 180, height: 120, heatLevel: 28, urgency: 'low', productCount: 55, lowStockCount: 1 },
    { id: 's007', name: '收银台', category: '服务', x: 0, y: 290, width: 580, height: 60, heatLevel: 90, urgency: 'critical', productCount: 0, lowStockCount: 0 },
  ],
  employees: [
    { employeeId: 'e001', employeeName: '王收银', position: '收银员', zoneId: 's007', zoneName: '收银台', x: 50, y: 310, status: 'busy', currentTask: '服务顾客' },
    { employeeId: 'e002', employeeName: '刘收银', position: '收银员', zoneId: 's007', zoneName: '收银台', x: 200, y: 310, status: 'busy', currentTask: '服务顾客' },
    { employeeId: 'e003', employeeName: '李理货', position: '理货员', zoneId: 's001', zoneName: '生鲜区', x: 80, y: 60, status: 'busy', currentTask: '补货' },
    { employeeId: 'e004', employeeName: '张理货', position: '理货员', zoneId: 's004', zoneName: '饮料区', x: 80, y: 200, status: 'idle' },
    { employeeId: 'e005', employeeName: '陈保洁', position: '保洁员', zoneId: 's002', zoneName: '食品区', x: 280, y: 60, status: 'busy', currentTask: '清洁' },
    { employeeId: 'e006', employeeName: '周保安', position: '保安员', zoneId: 's007', zoneName: '收银台', x: 500, y: 310, status: 'idle' },
  ],
};

export const mockAlerts: AlertItem[] = [
  { id: 'a001', type: 'lowStock', title: '库存预警', description: '生鲜区有3种商品库存低于安全库存', severity: 'error', storeId: 'store001', storeName: '中心店', relatedId: 'p001', status: 'unread', createTime: '2024-01-15 09:30:00' },
  { id: 'a002', type: 'lowStock', title: '库存预警', description: '饮料区可口可乐库存不足', severity: 'warning', storeId: 'store001', storeName: '中心店', relatedId: 'p002', status: 'unread', createTime: '2024-01-15 09:15:00' },
  { id: 'a003', type: 'schedulingConflict', title: '排班冲突', description: '明天早班缺少1名收银员', severity: 'warning', storeId: 'store001', storeName: '中心店', relatedId: 'sh001', status: 'unread', createTime: '2024-01-15 08:45:00' },
  { id: 'a004', type: 'promotionExpiring', title: '促销即将过期', description: '"新年特惠"活动将于3天后结束', severity: 'info', storeId: 'store001', storeName: '中心店', relatedId: 'prom001', status: 'read', createTime: '2024-01-14 16:00:00' },
  { id: 'a005', type: 'expiringProduct', title: '商品临期', description: '有5种乳制品将在7天内过期', severity: 'error', storeId: 'store001', storeName: '中心店', relatedId: 'p003', status: 'unread', createTime: '2024-01-15 07:00:00' },
  { id: 'a006', type: 'deviceFault', title: '设备故障', description: '3号收银机扫码枪异常', severity: 'warning', storeId: 'store001', storeName: '中心店', relatedId: 'dev003', status: 'resolved', createTime: '2024-01-14 14:20:00' },
  { id: 'a007', type: 'employeeLeave', title: '员工请假', description: '李理货申请明天休假', severity: 'info', storeId: 'store001', storeName: '中心店', relatedId: 'e003', status: 'unread', createTime: '2024-01-15 10:00:00' },
];
