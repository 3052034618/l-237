import { create } from 'zustand';
import dayjs from 'dayjs';
import type { SalesStats } from '../types';
import { mockSalesStats, generateSalesStats } from '../data/mock/reports';
import { exportSalesStatsPDF, exportMonthlyReportPDF, type MonthlyReportData } from '../utils/pdf';

interface SalesFilters {
  startDate?: string;
  endDate?: string;
  storeId?: string;
  category?: string;
}

interface ReportsState {
  salesStats: SalesStats[];
  fetchSalesStats: (filters?: SalesFilters) => Promise<void>;
  exportPDF: (reportData?: MonthlyReportData) => Promise<void>;
}

export const useReportsStore = create<ReportsState>((set, get) => ({
  salesStats: [],

  fetchSalesStats: async (filters?: SalesFilters) => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    let stats = [...mockSalesStats];

    if (filters) {
      if (filters.startDate) {
        stats = stats.filter((s) => dayjs(s.date).isAfter(dayjs(filters.startDate!).subtract(1, 'day')));
      }
      if (filters.endDate) {
        stats = stats.filter((s) => dayjs(s.date).isBefore(dayjs(filters.endDate!).add(1, 'day')));
      }
      if (filters.category) {
        stats = stats.map((s) => ({
          ...s,
          salesByCategory: s.salesByCategory.filter((c) => c.category === filters.category),
        }));
      }
    }

    if (stats.length === 0 && filters?.startDate && filters?.endDate) {
      const days = dayjs(filters.endDate).diff(dayjs(filters.startDate), 'day') + 1;
      stats = generateSalesStats(filters.endDate, days);
    }

    set({ salesStats: stats });
  },

  exportPDF: async (reportData?: MonthlyReportData) => {
    if (reportData) {
      await exportMonthlyReportPDF(reportData);
      return;
    }

    const { salesStats } = get();
    if (salesStats.length === 0) {
      await get().fetchSalesStats();
    }

    const stats = get().salesStats;
    await exportSalesStatsPDF(stats);
  },
}));
