import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  ChevronRight,
  Bell,
  Store,
  User,
  LogOut,
  Settings,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import { Button, Dropdown, Badge, Select, Breadcrumb, Avatar } from 'antd';
import type { MenuProps } from 'antd';

interface HeaderProps {
  collapsed: boolean;
  onToggle: () => void;
}

const breadcrumbMap: Record<string, string> = {
  '/dashboard': '运营驾驶舱',
  '/replenishment': '智能补货',
  '/promotion': '促销管理',
  '/checkout': '收银结算',
  '/scheduling': '员工排班',
  '/reports': '统计报表',
};

const storeOptions = [
  { value: 'store-1', label: '市中心旗舰店' },
  { value: 'store-2', label: '万达广场店' },
  { value: 'store-3', label: '社区便利分店' },
];

export default function Header({ onToggle }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentStore, setCurrentStore] = useState('store-1');

  const currentPage = breadcrumbMap[location.pathname] || '首页';

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <User className="w-4 h-4" />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <Settings className="w-4 h-4" />,
      label: '系统设置',
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogOut className="w-4 h-4" />,
      label: '退出登录',
      danger: true,
      onClick: () => {
        localStorage.removeItem('token');
        navigate('/login');
      },
    },
  ];

  const notificationItems: MenuProps['items'] = [
    {
      key: '1',
      label: (
        <div className="py-1">
          <p className="text-sm font-medium text-gray-900">补货提醒</p>
          <p className="text-xs text-gray-500 mt-0.5">牛奶货架库存不足，请及时补货</p>
          <p className="text-xs text-gray-400 mt-1">5分钟前</p>
        </div>
      ),
    },
    {
      key: '2',
      label: (
        <div className="py-1">
          <p className="text-sm font-medium text-gray-900">促销审批</p>
          <p className="text-xs text-gray-500 mt-0.5">端午节促销活动待您审批</p>
          <p className="text-xs text-gray-400 mt-1">30分钟前</p>
        </div>
      ),
    },
    {
      key: '3',
      label: (
        <div className="py-1">
          <p className="text-sm font-medium text-gray-900">系统通知</p>
          <p className="text-xs text-gray-500 mt-0.5">本周销售报表已生成</p>
          <p className="text-xs text-gray-400 mt-1">2小时前</p>
        </div>
      ),
    },
  ];

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <Button
          type="text"
          icon={<Menu className="w-5 h-5" />}
          onClick={onToggle}
          className="text-gray-600 hover:text-primary-500 hover:bg-gray-50"
        />
        <Breadcrumb
          separator={<ChevronRight className="w-4 h-4 text-gray-400" />}
          className="hidden sm:block"
          items={[
            { title: <span className="text-gray-500">首页</span> },
            { title: <span className="text-gray-900 font-medium">{currentPage}</span> },
          ]}
        />
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <div className="hidden md:flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-500" />
          <Select
            value={currentStore}
            onChange={setCurrentStore}
            options={storeOptions}
            variant="borderless"
            className="w-44"
            size="middle"
            suffixIcon={<Store className="w-4 h-4 text-gray-400" />}
          />
        </div>

        <Dropdown menu={{ items: notificationItems }} placement="bottomRight" trigger={['click']}>
          <Button
            type="text"
            className="relative text-gray-600 hover:text-primary-500 hover:bg-gray-50"
          >
            <Badge count={3} size="small" offset={[2, 2]}>
              <Bell className="w-5 h-5" />
            </Badge>
          </Button>
        </Dropdown>

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors">
            <Avatar
              size={32}
              className="bg-primary-100 flex items-center justify-center"
              icon={<User className="w-4 h-4 text-primary-600" />}
            />
            <div className="hidden lg:block">
              <p className="text-sm font-medium text-gray-900 leading-tight">张经理</p>
              <p className="text-xs text-gray-500 leading-tight">门店店长</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400 hidden lg:block" />
          </div>
        </Dropdown>
      </div>
    </header>
  );
}
