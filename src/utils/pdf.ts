import jsPDF from 'jspdf';
import { formatCurrency, formatDate, formatNumber } from './format';
import type { SalesStats } from '../types';

export interface MonthlyReportData {
  title: string;
  startDate: string;
  endDate: string;
  kpis: {
    totalSales: number;
    totalOrders: number;
    totalVisitors: number;
    averageOrderValue: number;
    grossMargin: number;
  };
  salesTrend: { date: string; sales: number }[];
  categorySales: { category: string; amount: number; percentage: number }[];
  summary: string;
}

export const exportMonthlyReportPDF = async (data: MonthlyReportData): Promise<void> => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(data.title, pageWidth / 2, y, { align: 'center' });
  y += 15;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`报告周期: ${formatDate(data.startDate)} 至 ${formatDate(data.endDate)}`, pageWidth / 2, y, { align: 'center' });
  y += 15;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('核心KPI指标', 14, y);
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const kpis = [
    ['总销售额', formatCurrency(data.kpis.totalSales)],
    ['订单总数', formatNumber(data.kpis.totalOrders)],
    ['访客总数', formatNumber(data.kpis.totalVisitors)],
    ['客单价', formatCurrency(data.kpis.averageOrderValue)],
    ['毛利率', `${data.kpis.grossMargin.toFixed(2)}%`],
  ];

  kpis.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 14 + col * 90;
    const ky = y + row * 8;
    doc.text(`${label}:`, x, ky);
    doc.text(value, x + 40, ky);
  });

  y += Math.ceil(kpis.length / 2) * 8 + 15;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('销售趋势图', 14, y);
  y += 10;

  const chartWidth = pageWidth - 28;
  const chartHeight = 60;
  const chartX = 14;
  const chartY = y;

  doc.setDrawColor(200);
  doc.rect(chartX, chartY, chartWidth, chartHeight);

  if (data.salesTrend.length > 0) {
    const maxSales = Math.max(...data.salesTrend.map((d) => d.sales));
    const minSales = Math.min(...data.salesTrend.map((d) => d.sales));
    const range = maxSales - minSales || 1;

    doc.setDrawColor(66, 139, 202);
    doc.setFillColor(66, 139, 202);

    data.salesTrend.forEach((point, i) => {
      const x = chartX + (i / (data.salesTrend.length - 1)) * chartWidth;
      const normalizedHeight = ((point.sales - minSales) / range) * (chartHeight - 10);
      const py = chartY + chartHeight - 5 - normalizedHeight;

      doc.circle(x, py, 1.5, 'F');

      if (i > 0) {
        const prevPoint = data.salesTrend[i - 1];
        const prevNormalizedHeight = ((prevPoint.sales - minSales) / range) * (chartHeight - 10);
        const prevPy = chartY + chartHeight - 5 - prevNormalizedHeight;
        const prevX = chartX + ((i - 1) / (data.salesTrend.length - 1)) * chartWidth;
        doc.line(prevX, prevPy, x, py);
      }
    });

    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(formatCurrency(maxSales), chartX - 2, chartY + 5, { align: 'right' });
    doc.text(formatCurrency(minSales), chartX - 2, chartY + chartHeight - 5, { align: 'right' });
  }

  y += chartHeight + 15;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0);
  doc.text('品类销售占比', 14, y);
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  data.categorySales.forEach((item) => {
    doc.text(`${item.category}: ${formatCurrency(item.amount)} (${item.percentage.toFixed(1)}%)`, 18, y);
    y += 7;
  });

  y += 8;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('分析摘要', 14, y);
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const lines = doc.splitTextToSize(data.summary, pageWidth - 28);
  lines.forEach((line: string) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 14, y);
    y += 6;
  });

  const fileName = `月度经营报告_${formatDate(data.startDate)}_${formatDate(data.endDate)}.pdf`;
  doc.save(fileName);
};

export const exportSalesStatsPDF = async (
  stats: SalesStats[],
  title: string = '销售报表'
): Promise<void> => {
  if (stats.length === 0) return;

  const totalSales = stats.reduce((sum, s) => sum + s.totalSales, 0);
  const totalOrders = stats.reduce((sum, s) => sum + s.orderCount, 0);
  const totalVisitors = stats.reduce((sum, s) => sum + s.customerCount, 0);

  const categoryMap = new Map<string, number>();
  stats.forEach((s) => {
    s.salesByCategory.forEach((c) => {
      categoryMap.set(c.category, (categoryMap.get(c.category) || 0) + c.amount);
    });
  });

  const categoryTotal = Array.from(categoryMap.values()).reduce((a, b) => a + b, 0);
  const categorySales = Array.from(categoryMap.entries()).map(([category, amount]) => ({
    category,
    amount: Math.round(amount * 100) / 100,
    percentage: Math.round((amount / categoryTotal) * 10000) / 100,
  }));

  const reportData: MonthlyReportData = {
    title,
    startDate: stats[0].date,
    endDate: stats[stats.length - 1].date,
    kpis: {
      totalSales: Math.round(totalSales * 100) / 100,
      totalOrders,
      totalVisitors,
      averageOrderValue: Math.round((totalSales / totalOrders) * 100) / 100,
      grossMargin: 28.5,
    },
    salesTrend: stats.map((s) => ({ date: s.date, sales: s.totalSales })),
    categorySales,
    summary: `本报告周期内，门店总销售额达到${formatCurrency(totalSales)}，共完成${formatNumber(totalOrders)}笔订单，接待访客${formatNumber(totalVisitors)}人次。整体经营状况良好，各品类销售表现稳定，建议继续保持现有运营策略，关注高毛利品类的推广。`,
  };

  await exportMonthlyReportPDF(reportData);
};
