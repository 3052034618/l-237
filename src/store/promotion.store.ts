import { create } from 'zustand';
import dayjs from 'dayjs';
import type { Promotion, PromotionRule, TransactionItem } from '../types';
import { mockPromotions } from '../data/mock/promotions';

interface CreatePromotionData {
  name: string;
  type: 'discount' | 'fullReduce' | 'bundle';
  rules: PromotionRule;
  products: string[];
  startTime: string;
  endTime: string;
  minPurchase?: number;
  maxDiscount?: number;
}

interface PromotionState {
  promotions: Promotion[];
  fetchPromotions: () => Promise<void>;
  createPromotion: (data: CreatePromotionData) => Promise<Promotion | null>;
  validatePromotion: (id: string) => Promise<{ valid: boolean; message?: string }>;
  calculateDiscount: (
    products: TransactionItem[],
    memberLevel?: '普通' | '银卡' | '金卡' | '钻石'
  ) => { discountAmount: number; finalTotal: number; appliedPromotions: string[] };
}

const memberDiscountRates: Record<string, number> = {
  普通: 1,
  银卡: 0.98,
  金卡: 0.95,
  钻石: 0.9,
};

export const usePromotionStore = create<PromotionState>((set, get) => ({
  promotions: [],

  fetchPromotions: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    set({ promotions: JSON.parse(JSON.stringify(mockPromotions)) });
  },

  createPromotion: async (data: CreatePromotionData): Promise<Promotion | null> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const now = dayjs();
    const start = dayjs(data.startTime);
    const end = dayjs(data.endTime);

    let status: 'active' | 'upcoming' | 'ended' = 'upcoming';
    if (now.isAfter(end)) {
      status = 'ended';
    } else if (now.isAfter(start) || now.isSame(start)) {
      status = 'active';
    }

    const newPromotion: Promotion = {
      id: `prom${Date.now()}`,
      name: data.name,
      type: data.type,
      rules: data.rules,
      products: data.products,
      startTime: data.startTime,
      endTime: data.endTime,
      status,
      minPurchase: data.minPurchase || 0,
      maxDiscount: data.maxDiscount || 0,
    };

    set((state) => ({
      promotions: [...state.promotions, newPromotion],
    }));

    return newPromotion;
  },

  validatePromotion: async (id: string): Promise<{ valid: boolean; message?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const promotion = get().promotions.find((p) => p.id === id) || mockPromotions.find((p) => p.id === id);

    if (!promotion) {
      return { valid: false, message: '促销不存在' };
    }

    const now = dayjs();
    const start = dayjs(promotion.startTime);
    const end = dayjs(promotion.endTime);

    if (now.isBefore(start)) {
      return { valid: false, message: '促销尚未开始' };
    }

    if (now.isAfter(end)) {
      return { valid: false, message: '促销已结束' };
    }

    return { valid: true };
  },

  calculateDiscount: (
    products: TransactionItem[],
    memberLevel?: '普通' | '银卡' | '金卡' | '钻石'
  ): { discountAmount: number; finalTotal: number; appliedPromotions: string[] } => {
    const activePromotions = get().promotions.filter((p) => p.status === 'active');
    const appliedPromotions: string[] = [];

    let subtotal = products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
    let discountAmount = 0;

    activePromotions.forEach((promo) => {
      const applicableProducts = products.filter((p) => promo.products.includes(p.productId));
      if (applicableProducts.length === 0) return;

      const applicableSubtotal = applicableProducts.reduce(
        (sum, p) => sum + p.quantity * p.unitPrice,
        0
      );

      if (promo.minPurchase > 0 && applicableSubtotal < promo.minPurchase) return;

      if (promo.type === 'discount' && promo.rules.discountRate) {
        const discount = applicableSubtotal * (1 - promo.rules.discountRate);
        const actualDiscount = promo.maxDiscount > 0 ? Math.min(discount, promo.maxDiscount) : discount;
        discountAmount += actualDiscount;
        appliedPromotions.push(promo.name);
      } else if (promo.type === 'fullReduce' && promo.rules.condition && promo.rules.reduceAmount) {
        const times = Math.floor(applicableSubtotal / promo.rules.condition);
        const discount = times * promo.rules.reduceAmount;
        const actualDiscount = promo.maxDiscount > 0 ? Math.min(discount, promo.maxDiscount) : discount;
        discountAmount += actualDiscount;
        appliedPromotions.push(promo.name);
      } else if (promo.type === 'bundle' && promo.rules.bundleProducts && promo.rules.bundlePrice) {
        const bundleCount = Math.min(
          ...promo.rules.bundleProducts.map(
            (pid) => applicableProducts.find((p) => p.productId === pid)?.quantity || 0
          )
        );
        if (bundleCount > 0) {
          const bundleOriginalPrice = promo.rules.bundleProducts.reduce((sum, pid) => {
            const product = applicableProducts.find((p) => p.productId === pid);
            return sum + (product?.unitPrice || 0);
          }, 0);
          const discount = bundleCount * (bundleOriginalPrice - promo.rules.bundlePrice);
          discountAmount += Math.max(0, discount);
          appliedPromotions.push(promo.name);
        }
      }
    });

    if (memberLevel && memberDiscountRates[memberLevel]) {
      const afterPromoTotal = subtotal - discountAmount;
      const memberDiscount = afterPromoTotal * (1 - memberDiscountRates[memberLevel]);
      discountAmount += memberDiscount;
      appliedPromotions.push(`会员折扣(${memberLevel})`);
    }

    const finalTotal = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
    discountAmount = Math.round(discountAmount * 100) / 100;

    return { discountAmount, finalTotal, appliedPromotions };
  },
}));
