import type { SalesStats } from '../../types';

const categories = ['生鲜', '食品', '日用品', '饮料', '冷冻', '调味品'];

const generateDailyStats = (date: string): SalesStats => {
  const totalSales = 25000 + Math.random() * 10000;
  const orderCount = 300 + Math.floor(Math.random() * 100);
  const customerCount = 800 + Math.floor(Math.random() * 200);

  const salesByCategory = categories.map((cat) => {
    const amount = totalSales * (0.1 + Math.random() * 0.25);
    return {
      category: cat,
      amount: Math.round(amount * 100) / 100,
      percentage: 0,
    };
  });

  const categoryTotal = salesByCategory.reduce((sum, c) => sum + c.amount, 0);
  salesByCategory.forEach((c) => {
    c.percentage = Math.round((c.amount / categoryTotal) * 10000) / 100;
  });

  const topProducts = [
    { productId: 'p001', productName: '蒙牛纯牛奶250ml', quantity: 120 + Math.floor(Math.random() * 50), revenue: 0 },
    { productId: 'p003', productName: '可口可乐330ml', quantity: 100 + Math.floor(Math.random() * 80), revenue: 0 },
    { productId: 'p010', productName: '双汇王中王火腿肠', quantity: 80 + Math.floor(Math.random() * 60), revenue: 0 },
    { productId: 'p006', productName: '金龙鱼调和油5L', quantity: 20 + Math.floor(Math.random() * 15), revenue: 0 },
    { productId: 'p008', productName: '海飞丝洗发水750ml', quantity: 15 + Math.floor(Math.random() * 10), revenue: 0 },
  ].map((p) => ({
    ...p,
    revenue: Math.round(p.quantity * (p.productId === 'p001' ? 3.5 : p.productId === 'p003' ? 2.5 : p.productId === 'p010' ? 2.0 : p.productId === 'p006' ? 68.0 : 59.9) * 100) / 100,
  }));

  return {
    date,
    totalSales: Math.round(totalSales * 100) / 100,
    orderCount,
    averageOrderValue: Math.round((totalSales / orderCount) * 100) / 100,
    customerCount,
    salesByCategory,
    topProducts,
  };
};

export const generateSalesStats = (startDate: string, days: number): SalesStats[] => {
  const stats: SalesStats[] = [];
  const base = new Date(startDate);

  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    stats.unshift(generateDailyStats(d.toISOString().split('T')[0]));
  }

  return stats;
};

export const mockSalesStats: SalesStats[] = generateSalesStats('2024-01-15', 30);
