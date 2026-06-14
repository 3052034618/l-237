import { cn } from '@/lib/utils';

export type StatusType =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'confirmed'
  | 'active'
  | 'ended'
  | 'processing'
  | 'cancelled'
  | 'completed'
  | 'shipped'
  | 'received';

interface StatusBadgeProps {
  status: StatusType;
  size?: 'sm' | 'md';
}

const statusConfig: Record<StatusType, { label: string; className: string; dotColor: string }> = {
  pending: {
    label: '待审批',
    className: 'bg-orange-50 text-orange-700 border-orange-200',
    dotColor: 'bg-orange-500',
  },
  approved: {
    label: '已通过',
    className: 'bg-green-50 text-green-700 border-green-200',
    dotColor: 'bg-green-500',
  },
  rejected: {
    label: '已拒绝',
    className: 'bg-red-50 text-red-700 border-red-200',
    dotColor: 'bg-red-500',
  },
  confirmed: {
    label: '已确认',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
  },
  active: {
    label: '进行中',
    className: 'bg-green-50 text-green-700 border-green-200',
    dotColor: 'bg-green-500',
  },
  ended: {
    label: '已结束',
    className: 'bg-gray-50 text-gray-600 border-gray-200',
    dotColor: 'bg-gray-400',
  },
  processing: {
    label: '处理中',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
  },
  cancelled: {
    label: '已取消',
    className: 'bg-gray-50 text-gray-600 border-gray-200',
    dotColor: 'bg-gray-400',
  },
  completed: {
    label: '已完成',
    className: 'bg-green-50 text-green-700 border-green-200',
    dotColor: 'bg-green-500',
  },
  shipped: {
    label: '已发货',
    className: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    dotColor: 'bg-cyan-500',
  },
  received: {
    label: '已收货',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
  },
};

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        config.className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dotColor)} />
      {config.label}
    </span>
  );
}
