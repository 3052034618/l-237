import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mockUsers, type MockUser } from '../data/mock/users';

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'purchase' | 'manager' | 'cashier' | 'warehouse' | 'store_manager';
  storeId: string;
  avatar: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (username: string, password: string): Promise<boolean> => {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const foundUser = mockUsers.find(
          (u: MockUser) => u.username === username && u.password === password
        );

        if (foundUser) {
          const user: User = {
            id: foundUser.id,
            name: foundUser.name,
            role: foundUser.role,
            storeId: foundUser.storeId,
            avatar: foundUser.avatar,
          };
          const token = `mock-token-${Date.now()}-${foundUser.id}`;
          set({ user, token, isAuthenticated: true });
          return true;
        }

        return false;
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);
