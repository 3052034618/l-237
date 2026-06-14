import dayjs from 'dayjs';

export const formatCurrency = (num: number): string => {
  if (num === null || num === undefined || isNaN(num)) return '¥0.00';
  return `¥${num.toFixed(2)}`;
};

export const formatPercent = (num: number): string => {
  if (num === null || num === undefined || isNaN(num)) return '0%';
  return `${num.toFixed(2)}%`;
};

export const formatDate = (date: string | Date | number): string => {
  if (!date) return '';
  return dayjs(date).format('YYYY-MM-DD');
};

export const formatDateTime = (date: string | Date | number): string => {
  if (!date) return '';
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

export const formatNumber = (num: number): string => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return num.toLocaleString('zh-CN');
};
