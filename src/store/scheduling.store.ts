import { create } from 'zustand';
import type { Employee, Shift, SwapRequest } from '../types';
import {
  mockEmployees,
  generateShifts,
  mockSwapRequests,
  mockVisitorForecast,
} from '../data/mock/scheduling';

interface VisitorForecastItem {
  date: string;
  forecast: number;
  actual?: number;
}

interface CreateSwapRequestData {
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
  originalDate: string;
  originalShift: string;
  targetDate: string;
  targetShift: string;
  reason: string;
}

interface SchedulingState {
  employees: Employee[];
  shifts: Shift[];
  swapRequests: SwapRequest[];
  visitorForecast: VisitorForecastItem[];
  fetchEmployees: () => Promise<void>;
  fetchShifts: (storeId: string, week: string) => Promise<void>;
  createSwapRequest: (data: CreateSwapRequestData) => Promise<SwapRequest | null>;
  approveSwapRequest: (id: string) => Promise<boolean>;
  fetchVisitorForecast: () => Promise<void>;
}

export const useSchedulingStore = create<SchedulingState>((set, get) => ({
  employees: [],
  shifts: [],
  swapRequests: [],
  visitorForecast: [],

  fetchEmployees: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    set({ employees: JSON.parse(JSON.stringify(mockEmployees)) });
  },

  fetchShifts: async (storeId: string, week: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const shifts = generateShifts(storeId, week);
    set({ shifts });
  },

  createSwapRequest: async (data: CreateSwapRequestData): Promise<SwapRequest | null> => {
    await new Promise((resolve) => setTimeout(resolve, 400));

    const newRequest: SwapRequest = {
      id: `sw${Date.now()}`,
      ...data,
      status: 'pending',
      createTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };

    set((state) => ({
      swapRequests: [...state.swapRequests, newRequest],
    }));

    return newRequest;
  },

  approveSwapRequest: async (id: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const request = get().swapRequests.find((r) => r.id === id);
    if (!request) return false;

    set((state) => ({
      swapRequests: state.swapRequests.map((r) =>
        r.id === id ? { ...r, status: 'approved' } : r
      ),
      shifts: state.shifts.map((s) => {
        if (s.employeeId === request.requesterId && s.date === request.originalDate && s.shiftType === request.originalShift) {
          return { ...s, employeeId: request.targetId, employeeName: request.targetName };
        }
        if (s.employeeId === request.targetId && s.date === request.targetDate && s.shiftType === request.targetShift) {
          return { ...s, employeeId: request.requesterId, employeeName: request.requesterName };
        }
        return s;
      }),
    }));

    return true;
  },

  fetchVisitorForecast: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ visitorForecast: JSON.parse(JSON.stringify(mockVisitorForecast)) });
  },
}));
