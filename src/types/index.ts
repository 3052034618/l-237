export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  phone: string;
  manager: string;
  area: number;
  openTime: string;
  closeTime: string;
  status: 'open' | 'closed' | 'renovation';
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: '生鲜' | '食品' | '日用品' | '饮料' | '冷冻' | '调味品';
  price: number;
  cost: number;
  stock: number;
  safetyStock: number;
  unit: string;
  barcode: string;
  supplier: string;
  productionDate: string;
  expirationDate: string;
  location: string;
}

export interface ReplenishmentItem {
  productId: string;
  productName: string;
  currentStock: number;
  safetyStock: number;
  requestQuantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface ReplenishmentPlan {
  id: string;
  storeId: string;
  storeName: string;
  supplierId: string;
  supplierName: string;
  items: ReplenishmentItem[];
  totalAmount: number;
  status: 'pending' | 'approved' | 'confirmed' | 'shipped' | 'received' | 'cancelled';
  createTime: string;
  expectDeliveryTime: string;
  actualDeliveryTime?: string;
  operator: string;
  remark?: string;
}

export interface PromotionRule {
  type: 'discount' | 'fullReduce' | 'bundle';
  condition?: number;
  discountRate?: number;
  reduceAmount?: number;
  bundleProducts?: string[];
  bundlePrice?: number;
  description: string;
}

export interface Promotion {
  id: string;
  name: string;
  type: 'discount' | 'fullReduce' | 'bundle';
  rules: PromotionRule;
  products: string[];
  startTime: string;
  endTime: string;
  status: 'active' | 'upcoming' | 'ended';
  minPurchase: number;
  maxDiscount: number;
}

export interface TransactionItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  storeId: string;
  storeName: string;
  cashierId: string;
  cashierName: string;
  items: TransactionItem[];
  totalAmount: number;
  discountAmount: number;
  payAmount: number;
  payMethod: 'cash' | 'wechat' | 'alipay' | 'card';
  memberId?: string;
  memberName?: string;
  pointsEarned: number;
  createTime: string;
  status: 'completed' | 'refunded' | 'cancelled';
}

export interface Employee {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  phone: string;
  position: '收银员' | '理货员' | '店长' | '副店长' | '保洁员' | '保安员' | '采购员';
  storeId: string;
  storeName: string;
  hireDate: string;
  status: 'on' | 'off' | 'leave';
  salary: number;
}

export interface Shift {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  storeId: string;
  date: string;
  shiftType: '早班' | '中班' | '晚班';
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface SwapRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
  originalDate: string;
  originalShift: string;
  targetDate: string;
  targetShift: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createTime: string;
}

export interface SalesStats {
  date: string;
  totalSales: number;
  orderCount: number;
  averageOrderValue: number;
  customerCount: number;
  salesByCategory: {
    category: string;
    amount: number;
    percentage: number;
  }[];
  topProducts: {
    productId: string;
    productName: string;
    quantity: number;
    revenue: number;
  }[];
}

export interface HeatmapData {
  zones: {
    id: string;
    name: string;
    category: string;
    x: number;
    y: number;
    width: number;
    height: number;
    heatLevel: number;
    urgency: 'low' | 'medium' | 'high' | 'critical';
    productCount: number;
    lowStockCount: number;
  }[];
}

export interface EmployeePosition {
  employeeId: string;
  employeeName: string;
  position: string;
  zoneId: string;
  zoneName: string;
  x: number;
  y: number;
  status: 'busy' | 'idle' | 'rest';
  currentTask?: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  gender: 'male' | 'female';
  birthday: string;
  level: '普通' | '银卡' | '金卡' | '钻石';
  points: number;
  totalConsumption: number;
  joinDate: string;
  lastVisitDate: string;
  status: 'active' | 'inactive';
}

export interface AlertItem {
  id: string;
  type: 'lowStock' | 'schedulingConflict' | 'promotionExpiring' | 'expiringProduct' | 'deviceFault' | 'employeeLeave';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'error';
  storeId?: string;
  storeName?: string;
  relatedId?: string;
  status: 'unread' | 'read' | 'resolved';
  createTime: string;
}
