export interface MockUser {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'purchase' | 'manager' | 'cashier' | 'warehouse' | 'store_manager';
  storeId: string;
  avatar: string;
}

export const mockUsers: MockUser[] = [
  {
    id: 'u001',
    username: 'admin',
    password: '123456',
    name: '系统管理员',
    role: 'admin',
    storeId: 'all',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  },
  {
    id: 'u002',
    username: 'purchase',
    password: '123456',
    name: '张采购',
    role: 'purchase',
    storeId: 'store001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=purchase',
  },
  {
    id: 'u003',
    username: 'manager',
    password: '123456',
    name: '李经理',
    role: 'manager',
    storeId: 'store001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=manager',
  },
  {
    id: 'u004',
    username: 'cashier',
    password: '123456',
    name: '王收银',
    role: 'cashier',
    storeId: 'store001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cashier',
  },
  {
    id: 'u005',
    username: 'warehouse',
    password: '123456',
    name: '赵仓管',
    role: 'warehouse',
    storeId: 'store001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=warehouse',
  },
  {
    id: 'u006',
    username: 'store_manager',
    password: '123456',
    name: '孙店长',
    role: 'store_manager',
    storeId: 'store001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=store',
  },
];
