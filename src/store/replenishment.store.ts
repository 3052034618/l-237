import { create } from 'zustand';
import type { ReplenishmentPlan, ReplenishmentItem } from '../types';
import { mockReplenishmentPlans } from '../data/mock/replenishment';

interface Adjustment {
  productId: string;
  newQuantity: number;
}

interface ReplenishmentState {
  plans: ReplenishmentPlan[];
  currentPlan: ReplenishmentPlan | null;
  fetchPlans: () => Promise<void>;
  fetchPlan: (id: string) => Promise<void>;
  approvePlan: (id: string, comment?: string) => Promise<boolean>;
  rejectPlan: (id: string, comment: string) => Promise<boolean>;
  confirmPlan: (id: string) => Promise<boolean>;
  adjustPlan: (id: string, adjustments: Adjustment[]) => Promise<boolean>;
}

export const useReplenishmentStore = create<ReplenishmentState>((set) => ({
  plans: [],
  currentPlan: null,

  fetchPlans: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    set({ plans: JSON.parse(JSON.stringify(mockReplenishmentPlans)) });
  },

  fetchPlan: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const plan = mockReplenishmentPlans.find((p) => p.id === id);
    set({ currentPlan: plan ? JSON.parse(JSON.stringify(plan)) : null });
  },

  approvePlan: async (id: string, comment?: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set((state) => ({
      plans: state.plans.map((p) =>
        p.id === id && p.status === 'pending'
          ? { ...p, status: 'approved', remark: comment || p.remark }
          : p
      ),
      currentPlan:
        state.currentPlan?.id === id && state.currentPlan.status === 'pending'
          ? { ...state.currentPlan, status: 'approved', remark: comment || state.currentPlan.remark }
          : state.currentPlan,
    }));
    return true;
  },

  rejectPlan: async (id: string, comment: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set((state) => ({
      plans: state.plans.map((p) =>
        p.id === id && p.status === 'pending'
          ? { ...p, status: 'cancelled', remark: comment }
          : p
      ),
      currentPlan:
        state.currentPlan?.id === id && state.currentPlan.status === 'pending'
          ? { ...state.currentPlan, status: 'cancelled', remark: comment }
          : state.currentPlan,
    }));
    return true;
  },

  confirmPlan: async (id: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set((state) => ({
      plans: state.plans.map((p) =>
        p.id === id && (p.status === 'approved' || p.status === 'shipped')
          ? { ...p, status: 'confirmed' }
          : p
      ),
      currentPlan:
        state.currentPlan?.id === id &&
        (state.currentPlan.status === 'approved' || state.currentPlan.status === 'shipped')
          ? { ...state.currentPlan, status: 'confirmed' }
          : state.currentPlan,
    }));
    return true;
  },

  adjustPlan: async (id: string, adjustments: Adjustment[]): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set((state) => {
      const updatePlan = (p: ReplenishmentPlan): ReplenishmentPlan => {
        if (p.id !== id || p.status !== 'pending') return p;

        const newItems: ReplenishmentItem[] = p.items.map((item) => {
          const adj = adjustments.find((a) => a.productId === item.productId);
          if (adj) {
            const newQuantity = adj.newQuantity;
            return {
              ...item,
              requestQuantity: newQuantity,
              subtotal: Math.round(newQuantity * item.unitPrice * 100) / 100,
            };
          }
          return item;
        });

        const newTotal = newItems.reduce((sum, i) => sum + i.subtotal, 0);
        return { ...p, items: newItems, totalAmount: Math.round(newTotal * 100) / 100 };
      };

      return {
        plans: state.plans.map(updatePlan),
        currentPlan: state.currentPlan ? updatePlan(state.currentPlan) : null,
      };
    });
    return true;
  },
}));
