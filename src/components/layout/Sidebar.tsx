import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tag,
  CreditCard,
  CalendarClock,
  BarChart3,
  Store,
  LogOut,
  User,
} from 'lucide-react';
import { Button, Tooltip } from 'antd';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
}

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: '运营驾驶舱' },
  { path: '/replenishment', icon: Package, label: '智能补货' },
  { path: '/promotion', icon: Tag, label: '促销管理' },
  { path: '/checkout', icon: CreditCard, label: '收银结算' },
  { path: '/scheduling', icon: CalendarClock, label: '员工排班' },
  { path: '/reports', icon: BarChart3, label: '统计报表' },
];

export default function Sidebar({ collapsed }: SidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'flex flex-col bg-white border-r border-gray-200 shadow-sidebar transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div
        className={cn(
          'flex items-center h-16 border-b border-gray-100 px-4',
          collapsed ? 'justify-center' : 'justify-between'
        )}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center flex-shrink-0">
            <Store className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-gray-900 whitespace-nowrap animate-fade-in">
              超市智慧运营系统
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Tooltip key={item.path} title={collapsed ? item.label : ''} placement="right">
              <NavLink
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  collapsed ? 'justify-center' : '',
                  isActive
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive ? 'text-white' : 'text-gray-500')} />
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </NavLink>
            </Tooltip>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 p-3">
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center">
                <User className="w-5 h-5 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">张经理</p>
                <p className="text-xs text-gray-500 truncate">门店店长</p>
              </div>
            </div>
            <Button
              danger
              type="text"
              icon={<LogOut className="w-4 h-4" />}
              className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              退出登录
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <Tooltip title="退出登录" placement="right">
              <Button
                danger
                type="text"
                icon={<LogOut className="w-4 h-4" />}
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
              />
            </Tooltip>
          </div>
        )}
      </div>
    </aside>
  );
}
