# 大型连锁超市智慧运营与商品调度系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A["用户界面层 (React + Vite)"] --> B["状态管理层 (Zustand)"]
    B --> C["业务逻辑层 (Service)"]
    C --> D["数据访问层 (Mock API)"]
    D --> E["本地数据存储 (Mock JSON)"]
    
    subgraph "UI 组件层"
        A1["运营驾驶舱 Dashboard"]
        A2["智能补货 Replenishment"]
        A3["促销管理 Promotion"]
        A4["收银结算 Checkout"]
        A5["员工排班 Scheduling"]
        A6["统计报表 Reports"]
    end
    
    A --> A1
    A --> A2
    A --> A3
    A --> A4
    A --> A5
    A --> A6
    
    subgraph "可视化层"
        V1["ECharts 图表库"]
        V2["SVG 热力图"]
        V3["jsPDF 报表导出"]
    end
    
    A1 --> V1
    A1 --> V2
    A6 --> V1
    A6 --> V3
```

## 2. 技术选型说明

- **前端框架**：React 18 + TypeScript，提供类型安全与组件化开发能力
- **构建工具**：Vite 5，快速热更新与构建
- **样式方案**：TailwindCSS 3，原子化 CSS 快速构建界面
- **状态管理**：Zustand，轻量级状态管理，替代 Redux 减少样板代码
- **图表可视化**：ECharts 5，支持丰富的图表类型与交互
- **路由管理**：React Router v6，单页应用路由
- **UI 组件**：Ant Design 5，企业级组件库，适配管理后台场景
- **报表导出**：jsPDF + html2canvas，实现 PDF 导出功能
- **Mock 数据**：本地 JSON 文件 + Mock Service Worker，模拟后端接口
- **日期处理**：dayjs，轻量级日期库

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|---------|---------|------|
| `/dashboard` | 运营驾驶舱 | 实时数据总览、门店热力图、预警中心 |
| `/replenishment` | 智能补货 | 补货计划列表、审批、库房确认 |
| `/replenishment/:id` | 补货计划详情 | 单条计划详细信息与审批操作 |
| `/promotion` | 促销管理 | 促销活动列表与管理 |
| `/promotion/create` | 创建促销活动 | 新建促销活动表单 |
| `/checkout` | 收银结算 | 收银台主界面 |
| `/checkout/records` | 交易记录 | 历史交易查询与管理 |
| `/scheduling` | 员工排班 | 排班日历、调班管理 |
| `/scheduling/forecast` | 客流预测 | 客流数据分析视图 |
| `/reports` | 统计报表 | 多维度数据统计 |
| `/reports/export` | 报告导出 | PDF 月度报告生成 |
| `/reports/heatmap` | 热力分布 | 货架补货热力与员工忙闲分布 |
| `/login` | 登录页 | 用户身份认证 |

## 4. API 接口定义（Mock）

### 4.1 类型定义

```typescript
// 通用响应结构
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 门店信息
interface Store {
  id: string;
  name: string;
  address: string;
  area: number;
  manager: string;
}

// 商品信息
interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  safetyStock: number;
  unit: string;
}

// 补货计划
interface ReplenishmentPlan {
  id: string;
  planDate: string;
  storeId: string;
  items: ReplenishmentItem[];
  status: 'pending' | 'approved' | 'rejected' | 'confirmed' | 'adjusted';
  approver?: string;
  approverComment?: string;
  createdAt: string;
}

interface ReplenishmentItem {
  productId: string;
  productName: string;
  suggestedQty: number;
  adjustedQty?: number;
  dcStock: number;
  supplierLeadDays: number;
  adjustReason?: string;
}

// 促销活动
interface Promotion {
  id: string;
  name: string;
  type: 'discount' | 'fullReduce' | 'bundle';
  startTime: string;
  endTime: string;
  status: 'draft' | 'active' | 'ended';
  products: string[];
  rules: PromotionRule;
  minDiscountRate: number;
}

interface PromotionRule {
  discountRate?: number;
  fullAmount?: number;
  reduceAmount?: number;
  bundleItems?: { productId: string; qty: number; price: number }[];
}

// 交易记录
interface Transaction {
  id: string;
  storeId: string;
  cashierId: string;
  memberId?: string;
  items: TransactionItem[];
  subtotal: number;
  discount: number;
  pointsUsed: number;
  total: number;
  paymentMethod: 'cash' | 'qrcode' | 'points' | 'mixed';
  status: 'completed' | 'refunded';
  createdAt: string;
}

interface TransactionItem {
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  discount: number;
}

// 员工排班
interface Employee {
  id: string;
  name: string;
  position: string;
  storeId: string;
}

interface Shift {
  id: string;
  employeeId: string;
  date: string;
  shiftType: 'morning' | 'afternoon' | 'night' | 'off';
  startTime: string;
  endTime: string;
}

interface SwapRequest {
  id: string;
  employeeId: string;
  fromShiftId: string;
  toShiftId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

// 统计数据
interface SalesStats {
  period: string;
  storeId?: string;
  category?: string;
  salesAmount: number;
  orderCount: number;
  grossProfit: number;
  grossMargin: number;
  inventoryTurnover: number;
}

// 热力图数据
interface HeatmapData {
  shelfId: string;
  shelfName: string;
  x: number;
  y: number;
  width: number;
  height: number;
  replenishmentUrgency: number; // 0-100
}

interface EmployeePosition {
  employeeId: string;
  employeeName: string;
  x: number;
  y: number;
  busyLevel: number; // 0-100
  status: 'idle' | 'normal' | 'busy';
}
```

### 4.2 主要接口

```typescript
// 运营数据
GET /api/dashboard/summary -> ApiResponse<{
  todaySales: number;
  todayOrders: number;
  todayVisitors: number;
  grossMargin: number;
  lowStockAlerts: number;
  pendingApprovals: number;
}>

GET /api/dashboard/heatmap/:storeId -> ApiResponse<{
  shelves: HeatmapData[];
  employees: EmployeePosition[];
}>

// 补货计划
GET /api/replenishment -> ApiResponse<ReplenishmentPlan[]>
POST /api/replenishment/:id/approve -> ApiResponse<void>
POST /api/replenishment/:id/reject -> ApiResponse<void>
POST /api/replenishment/:id/confirm -> ApiResponse<void>
POST /api/replenishment/:id/adjust -> ApiResponse<void>

// 促销活动
GET /api/promotions -> ApiResponse<Promotion[]>
POST /api/promotions -> ApiResponse<Promotion>
POST /api/promotions/:id/validate -> ApiResponse<{ valid: boolean; message?: string }>
POST /api/promotion/calculate -> ApiResponse<{
  subtotal: number;
  discount: number;
  memberDiscount: number;
  finalAmount: number;
}>

// 收银结算
POST /api/checkout -> ApiResponse<Transaction>
GET /api/checkout/records -> ApiResponse<Transaction[]>
POST /api/transaction/:id/refund -> ApiResponse<void>

// 员工排班
GET /api/schedule/:storeId/:week -> ApiResponse<Shift[]>
GET /api/employees -> ApiResponse<Employee[]>
POST /api/swap-request -> ApiResponse<SwapRequest>
POST /api/swap-request/:id/approve -> ApiResponse<void>
GET /api/forecast/visitor -> ApiResponse<{ date: string; forecast: number; actual?: number }[]>

// 统计报表
GET /api/reports/sales -> ApiResponse<SalesStats[]>
POST /api/reports/export/pdf -> ApiResponse<{ url: string }>
```

## 5. 数据模型（Mock）

### 5.1 实体关系图

```mermaid
erDiagram
    STORE ||--o{ PRODUCT : "拥有"
    STORE ||--o{ EMPLOYEE : "雇佣"
    STORE ||--o{ REPLENISHMENT_PLAN : "生成"
    REPLENISHMENT_PLAN ||--|{ REPLENISHMENT_ITEM : "包含"
    PRODUCT ||--o{ REPLENISHMENT_ITEM : "关联"
    PROMOTION ||--o{ PROMOTION_PRODUCT : "适用"
    PRODUCT ||--o{ PROMOTION_PRODUCT : "参与"
    TRANSACTION ||--|{ TRANSACTION_ITEM : "包含"
    PRODUCT ||--o{ TRANSACTION_ITEM : "涉及"
    EMPLOYEE ||--o{ SHIFT : "排班"
    EMPLOYEE ||--o{ SWAP_REQUEST : "发起"
    SHIFT ||--o{ SWAP_REQUEST : "关联"
```

### 5.2 Mock 数据结构

本地 `src/mock/` 目录下存放各模块的 JSON 模拟数据：

- `stores.json` - 门店信息
- `products.json` - 商品目录（含库存）
- `replenishment.json` - 补货计划
- `promotions.json` - 促销活动
- `transactions.json` - 交易记录
- `employees.json` - 员工信息
- `schedules.json` - 排班数据
- `reports.json` - 统计报表数据
- `heatmap.json` - 热力图坐标数据

## 6. 前端项目结构

```
src/
├── assets/              # 静态资源（图片、字体）
├── components/          # 公共组件
│   ├── layout/          # 布局组件（侧边栏、顶栏）
│   ├── charts/          # 图表封装组件
│   ├── cards/           # 数据卡片组件
│   └── common/          # 通用业务组件
├── pages/               # 页面组件
│   ├── dashboard/       # 运营驾驶舱
│   ├── replenishment/   # 智能补货
│   ├── promotion/       # 促销管理
│   ├── checkout/        # 收银结算
│   ├── scheduling/      # 员工排班
│   ├── reports/         # 统计报表
│   └── login/           # 登录页
├── store/               # Zustand 状态管理
│   ├── auth.store.ts
│   ├── dashboard.store.ts
│   ├── replenishment.store.ts
│   └── ...
├── services/            # API 服务层
│   ├── api.ts           # 请求封装
│   ├── dashboard.service.ts
│   ├── replenishment.service.ts
│   └── ...
├── mock/                # Mock 数据
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
│   ├── format.ts        # 格式化工具
│   ├── pdf.ts           # PDF 导出工具
│   └── heatmap.ts       # 热力图工具
├── hooks/               # 自定义 Hooks
├── App.tsx
├── main.tsx
└── index.css
```
