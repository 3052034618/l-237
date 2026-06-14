import { create } from 'zustand';
import type { AlertItem } from '../types';
import { mockSummary, mockHeatmapData, mockAlerts } from '../data/mock/dashboard';

interface ShelfZone {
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
}

interface EmployeePosition {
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

interface Summary {
  todaySales: number;
  todayOrders: number;
  todayVisitors: number;
  grossMargin: number;
  lowStockAlerts: number;
  pendingApprovals: number;
}

interface DashboardState {
  summary: Summary;
  heatmapData: {
    shelves: ShelfZone[];
    employees: EmployeePosition[];
  };
  alerts: AlertItem[];
  fetchSummary: () => Promise<void>;
  fetchHeatmap: (storeId?: string) => Promise<void>;
  fetchAlerts: () => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  summary: {
    todaySales: 0,
    todayOrders: 0,
    todayVisitors: 0,
    grossMargin: 0,
    lowStockAlerts: 0,
    pendingApprovals: 0,
  },
  heatmapData: {
    shelves: [],
    employees: [],
  },
  alerts: [],

  fetchSummary: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ summary: { ...mockSummary } });
  },

  fetchHeatmap: async (_storeId?: string) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    set({ heatmapData: JSON.parse(JSON.stringify(mockHeatmapData)) });
  },

  fetchAlerts: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ alerts: [...mockAlerts] });
  },

  markAlertRead: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, status: a.status === 'unread' ? 'read' : a.status } : a
      ),
    }));
  },
}));
