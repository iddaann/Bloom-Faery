import React, { useMemo, useState } from 'react';
import { ArrowRight, BarChart2 } from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import {
  buildTimeSeries,
  computeProfitLoss,
  filterExpensesByRange,
  filterSalesByRange,
  resolveDateWindow,
} from '../lib/analytics';
import { DatePeriodBar } from '../components/dashboard/DatePeriodBar';
import { KpiCardGrid } from '../components/dashboard/KpiCardGrid';
import { RevenueProfitChart } from '../components/dashboard/RevenueProfitChart';
import { OrdersDonutCard } from '../components/dashboard/OrdersDonutCard';
import { ChannelBarsCard } from '../components/dashboard/ChannelBarsCard';
import { ProfitFunnelCard } from '../components/dashboard/ProfitFunnelCard';
import { BestSellersTable } from '../components/dashboard/BestSellersTable';
import { RecentActivityTable } from '../components/dashboard/RecentActivityTable';

interface DashboardOverviewPageProps {
  onAddSale: () => void;
  onAddExpense: () => void;
}

export const DashboardOverviewPage: React.FC<DashboardOverviewPageProps> = ({
  onAddSale,
  onAddExpense,
}) => {
  const {
    sales,
    expenses,
    products,
    periodPreset,
    selectedDate,
    clock,
    searchQuery,
    setDashboardTab,
  } = useAppStore();

  const [chartDaysSpan, setChartDaysSpan] = useState(14);

  const windowRange = useMemo(
    () => resolveDateWindow(periodPreset, selectedDate, clock.todayKey),
    [periodPreset, selectedDate, clock.todayKey]
  );

  const filteredSales = useMemo(() => {
    const inRange = filterSalesByRange(sales, windowRange.startDate, windowRange.endDate);
    if (!searchQuery.trim()) return inRange;
    const q = searchQuery.toLowerCase();
    return inRange.filter(
      (s) =>
        s.productName.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.orderCode.toLowerCase().includes(q) ||
        s.channel.toLowerCase().includes(q)
    );
  }, [sales, windowRange, searchQuery]);

  const filteredExpenses = useMemo(() => {
    const inRange = filterExpensesByRange(expenses, windowRange.startDate, windowRange.endDate);
    if (!searchQuery.trim()) return inRange;
    const q = searchQuery.toLowerCase();
    return inRange.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.vendor.toLowerCase().includes(q)
    );
  }, [expenses, windowRange, searchQuery]);

  const currentReport = useMemo(
    () => computeProfitLoss(filteredSales, filteredExpenses),
    [filteredSales, filteredExpenses]
  );

  const previousReport = useMemo(() => {
    const prevSales = filterSalesByRange(sales, windowRange.prevStartDate, windowRange.prevEndDate);
    const prevExp = filterExpensesByRange(
      expenses,
      windowRange.prevStartDate,
      windowRange.prevEndDate
    );
    return computeProfitLoss(prevSales, prevExp);
  }, [sales, expenses, windowRange]);

  const timeSeries = useMemo(
    () => buildTimeSeries(sales, expenses, chartDaysSpan, clock.todayKey),
    [sales, expenses, chartDaysSpan, clock.todayKey]
  );

  return (
    <div className="space-y-5">
      <DatePeriodBar
        title="Dashboard"
        subtitle="Pantau pencatatan penjualan gelang, pengeluaran, dan laba bersih secara real-time."
        onAddSale={onAddSale}
        onAddExpense={onAddExpense}
      />

      {/* 4 KPI Cards matching ShopNova */}
      <KpiCardGrid current={currentReport} previous={previousReport} series={timeSeries} />

      {/* Middle 2-Column Analytics Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 flex flex-col gap-5">
          <RevenueProfitChart
            series={timeSeries}
            report={currentReport}
            daysSpan={chartDaysSpan}
            onChangeDaysSpan={setChartDaysSpan}
          />
          <ProfitFunnelCard report={currentReport} periodLabel={windowRange.label} />
        </div>

        <div className="lg:col-span-4 flex flex-col gap-5">
          <OrdersDonutCard
            sales={filteredSales}
            expenses={filteredExpenses}
            report={currentReport}
            onViewAll={() => setDashboardTab('sales')}
          />
          <ChannelBarsCard
            sales={filteredSales}
            onViewReport={() => setDashboardTab('profit-loss')}
          />
        </div>
      </div>

      {/* Bottom 2-Column Tables */}
      <div className="grid lg:grid-cols-2 gap-5">
        <BestSellersTable
          sales={filteredSales}
          products={products}
          onViewAll={() => setDashboardTab('products')}
        />
        <RecentActivityTable
          sales={filteredSales}
          now={clock.now}
          onViewAll={() => setDashboardTab('sales')}
        />
      </div>

      {/* Bottom Gradient CTA Banner matching Image 1 */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white p-5 sm:p-6 shadow-lg shadow-blue-600/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white text-blue-600 flex items-center justify-center shrink-0 shadow-md">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-100">
              Grow Smarter • Lunea Analytics
            </div>
            <div className="text-lg sm:text-xl font-extrabold mt-0.5">
              Buka Analisis Laba Rugi & Rekap Harian Lengkap
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDashboardTab('profit-loss')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-slate-900 hover:bg-blue-50 text-xs font-extrabold shadow-sm transition shrink-0"
        >
          Lihat Laporan Laba Rugi
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
