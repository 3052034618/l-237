import { create } from 'zustand';
import dayjs from 'dayjs';
import type { Transaction, TransactionItem, Member, Product } from '../types';
import { mockTransactions, mockProducts, mockMembers } from '../data/mock/checkout';
import { usePromotionStore } from './promotion.store';

interface CheckoutState {
  cart: TransactionItem[];
  currentMember: Member | null;
  transactions: Transaction[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  setMember: (member: Member | string) => Promise<boolean>;
  removeMember: () => void;
  checkout: (paymentMethod: 'cash' | 'wechat' | 'alipay' | 'card') => Promise<Transaction | null>;
  refund: (transactionId: string) => Promise<boolean>;
  fetchTransactions: () => Promise<void>;
  cartTotal: number;
  cartCount: number;
}

export const useCheckoutStore = create<CheckoutState>((set, get) => ({
  cart: [],
  currentMember: null,
  transactions: [],
  cartTotal: 0,
  cartCount: 0,

  addToCart: (product: Product) => {
    set((state) => {
      const existing = state.cart.find((item) => item.productId === product.id);
      let newCart: TransactionItem[];

      if (existing) {
        newCart = state.cart.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: Math.round((item.quantity + 1) * item.unitPrice * 100) / 100,
              }
            : item
        );
      } else {
        newCart = [
          ...state.cart,
          {
            productId: product.id,
            productName: product.name,
            quantity: 1,
            unitPrice: product.price,
            discount: 0,
            subtotal: product.price,
          },
        ];
      }

      return {
        cart: newCart,
        cartCount: newCart.reduce((sum, item) => sum + item.quantity, 0),
        cartTotal: newCart.reduce((sum, item) => sum + item.subtotal, 0),
      };
    });
  },

  removeFromCart: (productId: string) => {
    set((state) => {
      const newCart = state.cart.filter((item) => item.productId !== productId);
      return {
        cart: newCart,
        cartCount: newCart.reduce((sum, item) => sum + item.quantity, 0),
        cartTotal: newCart.reduce((sum, item) => sum + item.subtotal, 0),
      };
    });
  },

  updateQty: (productId: string, qty: number) => {
    if (qty <= 0) {
      get().removeFromCart(productId);
      return;
    }

    set((state) => {
      const newCart = state.cart.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: qty,
              subtotal: Math.round(qty * item.unitPrice * 100) / 100,
            }
          : item
      );
      return {
        cart: newCart,
        cartCount: newCart.reduce((sum, item) => sum + item.quantity, 0),
        cartTotal: newCart.reduce((sum, item) => sum + item.subtotal, 0),
      };
    });
  },

  clearCart: () => {
    set({ cart: [], cartCount: 0, cartTotal: 0 });
  },

  setMember: async (member: Member | string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 200));

    let foundMember: Member | null = null;
    if (typeof member === 'string') {
      foundMember = mockMembers.find((m) => m.id === member || m.phone === member) || null;
    } else {
      foundMember = member;
    }

    if (foundMember) {
      set({ currentMember: foundMember });
      return true;
    }
    return false;
  },

  removeMember: () => {
    set({ currentMember: null });
  },

  checkout: async (
    paymentMethod: 'cash' | 'wechat' | 'alipay' | 'card'
  ): Promise<Transaction | null> => {
    const state = get();
    if (state.cart.length === 0) return null;

    await new Promise((resolve) => setTimeout(resolve, 500));

    const { calculateDiscount } = usePromotionStore.getState();
    const memberLevel = state.currentMember?.level;
    const { discountAmount, finalTotal, appliedPromotions } = calculateDiscount(state.cart, memberLevel);

    const totalAmount = state.cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const pointsEarned = Math.floor(finalTotal / 10);

    const itemsWithDiscount = state.cart.map((item) => {
      const itemDiscount = appliedPromotions.length > 0
        ? Math.round((item.subtotal / totalAmount) * discountAmount * 100) / 100
        : 0;
      return {
        ...item,
        discount: itemDiscount,
        subtotal: Math.round((item.subtotal - itemDiscount) * 100) / 100,
      };
    });

    const transaction: Transaction = {
      id: `t${Date.now()}`,
      storeId: 'store001',
      storeName: '中心店',
      cashierId: 'u004',
      cashierName: '王收银',
      items: itemsWithDiscount,
      totalAmount: Math.round(totalAmount * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      payAmount: finalTotal,
      payMethod: paymentMethod,
      memberId: state.currentMember?.id,
      memberName: state.currentMember?.name,
      pointsEarned,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      status: 'completed',
    };

    set((prevState) => ({
      transactions: [transaction, ...prevState.transactions],
      cart: [],
      cartCount: 0,
      cartTotal: 0,
      currentMember: null,
    }));

    return transaction;
  },

  refund: async (transactionId: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.id === transactionId && t.status === 'completed' ? { ...t, status: 'refunded' } : t
      ),
    }));
    return true;
  },

  fetchTransactions: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    set({ transactions: JSON.parse(JSON.stringify(mockTransactions)) });
  },
}));
