import { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: number;
  trend?: number;
  trendUp?: boolean;
  icon: LucideIcon;
  color: 'primary' | 'accent' | 'blue' | 'purple' | 'cyan';
  prefix?: string;
  suffix?: string;
}

const colorClasses = {
  primary: {
    bg: 'bg-primary-50',
    icon: 'text-primary-500',
  },
  accent: {
    bg: 'bg-accent-50',
    icon: 'text-accent-500',
  },
  blue: {
    bg: 'bg-blue-50',
    icon: 'text-blue-500',
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'text-purple-500',
  },
  cyan: {
    bg: 'bg-cyan-50',
    icon: 'text-cyan-500',
  },
};

function useCountUp(target: number, duration: number = 1200) {
  const [count, setCount] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const start = 0;
    const end = target;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(start + (end - start) * easeOutQuart);
      setCount(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      startTimeRef.current = null;
    };
  }, [target, duration]);

  return count;
}

function formatNumber(num: number): string {
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + '亿';
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toLocaleString();
}

export default function KpiCard({
  title,
  value,
  trend,
  trendUp = true,
  icon: Icon,
  color,
  prefix = '',
  suffix = '',
}: KpiCardProps) {
  const animatedValue = useCountUp(value);
  const colors = colorClasses[color];
  const isPositiveTrend = trendUp;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all duration-300 animate-fade-in-up">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 mb-2">{title}</p>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">
            {prefix}
            {formatNumber(animatedValue)}
            {suffix}
          </p>
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-3">
              {isPositiveTrend ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span
                className={cn(
                  'text-sm font-semibold',
                  isPositiveTrend ? 'text-green-600' : 'text-red-600'
                )}
              >
                {isPositiveTrend ? '+' : ''}
                {trend}%
              </span>
              <span className="text-xs text-gray-400 ml-1">较上周</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
            colors.bg
          )}
        >
          <Icon className={cn('w-6 h-6', colors.icon)} />
        </div>
      </div>
    </div>
  );
}
