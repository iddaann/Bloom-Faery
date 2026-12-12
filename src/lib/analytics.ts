import type {
  DailyLedgerSummary,
  ExpenseCategory,
  ExpenseRecord,
  OrderStatus,
  PeriodPreset,
  Product,
  ProfitLossReport,
  SaleRecord,
  SalesChannel,
} from '../types';
import { getLocalDateKey, offsetLocalDateKey } from './formatters';

export interface DateWindow {
  startDate: string; // inclusive YYYY-MM-DD
  endDate: string;   // inclusive YYYY-MM-DD
  prevStartDate: string;
  prevEndDate: string;
  label: string;
}

export function resolveDateWindow(
  preset: PeriodPreset,
  customDate: string,
  todayKey: string = getLocalDateKey()
): DateWindow {
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const todayObj = new Date(ty, tm - 1, td);

  switch (preset) {
    case 'today': {
      const yest = offsetLocalDateKey(-1, todayObj);
      return {
        startDate: todayKey,
        endDate: todayKey,
        prevStartDate: yest,
        prevEndDate: yest,
        label: 'Hari Ini (Realtime)',
      };
    }
    case 'yesterday': {
      const yest = offsetLocalDateKey(-1, todayObj);
      const dayBefore = offsetLocalDateKey(-2, todayObj);
      return {
        startDate: yest,
        endDate: yest,
        prevStartDate: dayBefore,
        prevEndDate: dayBefore,
        label: 'Kemarin',
      };
    }
    case '7d': {
      return {
        startDate: offsetLocalDateKey(-6, todayObj),
        endDate: todayKey,
        prevStartDate: offsetLocalDateKey(-13, todayObj),
        prevEndDate: offsetLocalDateKey(-7, todayObj),
        label: '7 Hari Terakhir',
      };
    }
    case '30d': {
      return {
        startDate: offsetLocalDateKey(-29, todayObj),
        endDate: todayKey,
        prevStartDate: offsetLocalDateKey(-59, todayObj),
        prevEndDate: offsetLocalDateKey(-30, todayObj),
        label: '30 Hari Terakhir',
      };
    }
    case 'custom-date': {
      const target = customDate || todayKey;
      const [cy, cm, cd] = target.split('-').map(Number);
      const prev = offsetLocalDateKey(-1, new Date(cy, cm - 1, cd));
      return {
        startDate: target,
        endDate: target,
        prevStartDate: prev,
        prevEndDate: prev,
        label: `Tanggal ${target}`,
      };
    }
    case 'all':
    default:
      return {
        startDate: '2000-01-01',
        endDate: '2099-12-31',
        prevStartDate: '1999-01-01',
        prevEndDate: '1999-12-31',
        label: 'Semua Riwayat',
      };
  }
}

export function isDateInRange(dateKey: string, start: string, end: string): boolean {
  return dateKey >= start && dateKey <= end;
}

export function filterSalesByRange(sales: SaleRecord[], start: string, end: string): SaleRecord[] {
  return sales.filter((s) => isDateInRange(s.recordDate, start, end));
}

export function filterExpensesByRange(
  expenses: ExpenseRecord[],
  start: string,
  end: string
): ExpenseRecord[] {
  return expenses.filter((e) => isDateInRange(e.recordDate, start, end));
}

export function computeProfitLoss(
  sales: SaleRecord[],
  expenses: ExpenseRecord[]
): ProfitLossReport {
  const validSales = sales.filter((s) => s.status !== 'Dibatalkan');
  const cancelledOrders = sales.filter((s) => s.status === 'Dibatalkan').length;

  const grossRevenue = validSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalCogs = validSales.reduce((sum, s) => sum + s.totalCogs, 0);
  const grossProfit = grossRevenue - totalCogs;
  const operatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - operatingExpenses;

  const grossMarginPercent = grossRevenue > 0 ? (grossProfit / grossRevenue) * 100 : 0;
  const netMarginPercent = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const totalOrders = validSales.length;
  const totalUnitsSold = validSales.reduce((sum, s) => sum + s.quantity, 0);
  const avgOrderValue = totalOrders > 0 ? grossRevenue / totalOrders : 0;

  const catMap = new Map<ExpenseCategory, number>();
  for (const exp of expenses) {
    catMap.set(exp.category, (catMap.get(exp.category) ?? 0) + exp.amount);
  }

  const expensesByCategory = Array.from(catMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percent: operatingExpenses > 0 ? (amount / operatingExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    grossRevenue,
    totalCogs,
    grossProfit,
    operatingExpenses,
    netProfit,
    grossMarginPercent,
    netMarginPercent,
    totalOrders,
    cancelledOrders,
    totalUnitsSold,
    avgOrderValue,
    expensesByCategory,
  };
}

export function computeDeltaPercent(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function buildDailyLedger(
  sales: SaleRecord[],
  expenses: ExpenseRecord[],
  daysLimit = 30
): DailyLedgerSummary[] {
  const dateSet = new Set<string>();
  for (const s of sales) dateSet.add(s.recordDate);
  for (const e of expenses) dateSet.add(e.recordDate);

  const sortedDates = Array.from(dateSet).sort((a, b) => b.localeCompare(a)).slice(0, daysLimit);

  return sortedDates.map((date) => {
    const daySales = sales.filter((s) => s.recordDate === date && s.status !== 'Dibatalkan');
    const dayExpenses = expenses.filter((e) => e.recordDate === date);
    const revenue = daySales.reduce((sum, s) => sum + s.totalAmount, 0);
    const cogs = daySales.reduce((sum, s) => sum + s.totalCogs, 0);
    const grossProfit = revenue - cogs;
    const expTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - expTotal;
    const marginPercent = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    return {
      date,
      salesCount: daySales.length,
      unitsSold: daySales.reduce((sum, s) => sum + s.quantity, 0),
      revenue,
      cogs,
      grossProfit,
      expenses: expTotal,
      netProfit,
      marginPercent,
    };
  });
}

export function buildTimeSeries(
  sales: SaleRecord[],
  expenses: ExpenseRecord[],
  daysCount = 14,
  todayKey: string = getLocalDateKey()
): { date: string; revenue: number; expenses: number; netProfit: number; orders: number }[] {
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const todayObj = new Date(ty, tm - 1, td);

  const points: { date: string; revenue: number; expenses: number; netProfit: number; orders: number }[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const dateKey = offsetLocalDateKey(-i, todayObj);
    const daySales = sales.filter((s) => s.recordDate === dateKey && s.status !== 'Dibatalkan');
    const dayExpenses = expenses.filter((e) => e.recordDate === dateKey);
    const revenue = daySales.reduce((sum, s) => sum + s.totalAmount, 0);
    const cogs = daySales.reduce((sum, s) => sum + s.totalCogs, 0);
    const expTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);

    points.push({
      date: dateKey,
      revenue,
      expenses: expTotal,
      netProfit: revenue - cogs - expTotal,
      orders: daySales.length,
    });
  }
  return points;
}

export function computeStatusBreakdown(sales: SaleRecord[]) {
  const statuses: OrderStatus[] = ['Selesai', 'Diproses', 'Dikirim', 'Dibatalkan'];
  const total = sales.length;
  return statuses.map((status) => {
    const count = sales.filter((s) => s.status === status).length;
    return {
      status,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });
}

export function computeChannelBreakdown(sales: SaleRecord[]) {
  const validSales = sales.filter((s) => s.status !== 'Dibatalkan');
  const totalRevenue = validSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const map = new Map<SalesChannel, { revenue: number; orders: number }>();

  for (const s of validSales) {
    const curr = map.get(s.channel) ?? { revenue: 0, orders: 0 };
    map.set(s.channel, { revenue: curr.revenue + s.totalAmount, orders: curr.orders + 1 });
  }

  return Array.from(map.entries())
    .map(([channel, stats]) => ({
      channel,
      revenue: stats.revenue,
      orders: stats.orders,
      percent: totalRevenue > 0 ? Math.round((stats.revenue / totalRevenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeBestSellingBracelets(sales: SaleRecord[], products: Product[]) {
  const validSales = sales.filter((s) => s.status !== 'Dibatalkan');
  const map = new Map<
    string,
    { productId: string | null; name: string; units: number; revenue: number; profit: number }
  >();

  for (const s of validSales) {
    const key = s.productId ?? s.productName;
    const prev = map.get(key) ?? {
      productId: s.productId,
      name: s.productName,
      units: 0,
      revenue: 0,
      profit: 0,
    };
    map.set(key, {
      productId: s.productId,
      name: s.productName,
      units: prev.units + s.quantity,
      revenue: prev.revenue + s.totalAmount,
      profit: prev.profit + (s.totalAmount - s.totalCogs),
    });
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId || p.name === item.name),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
}
