import React from 'react';
import { DollarSign, Gem, Receipt, TrendingUp } from 'lucide-react';
import type { ProfitLossReport } from '../../types';
import { formatIDR } from '../../lib/formatters';
import { MiniSparkline } from '../common/MiniSparkline';
import { TrendDeltaBadge } from '../common/StatusBadge';

interface KpiCardGridProps {
  current: ProfitLossReport;
  previous: ProfitLossReport;
  series: { revenue: number; expenses: number; netProfit: number; orders: number }[];
}

export const KpiCardGrid: React.FC<KpiCardGridProps> = ({ current, previous, series }) => {
  const calcDelta = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  const totalTotalOutflow = current.totalCogs + current.operatingExpenses;
  const prevTotalOutflow = previous.totalCogs + previous.operatingExpenses;

  const cards = [
    {
      label: 'Total Penjualan',
      value: formatIDR(current.grossRevenue),
      delta: calcDelta(current.grossRevenue, previous.grossRevenue),
      icon: DollarSign,
      iconBg: 'bg-blue-500 shadow-blue-500/30',
      stroke: '#3B82F6',
      fill: '#3B82F6',
      sparkData: series.map((s) => s.revenue),
      subtitle: `${current.totalOrders} transaksi`,
    },
    {
      label: 'Total Pengeluaran & HPP',
      value: formatIDR(totalTotalOutflow),
      delta: calcDelta(totalTotalOutflow, prevTotalOutflow),
      icon: Receipt,
      iconBg: 'bg-violet-500 shadow-violet-500/30',
      stroke: '#8B5CF6',
      fill: '#8B5CF6',
      sparkData: series.map((s) => s.expenses),
      subtitle: `Ops: ${formatIDR(current.operatingExpenses)}`,
    },
    {
      label: 'Laba Bersih (Net Profit)',
      value: formatIDR(current.netProfit),
      delta: calcDelta(current.netProfit, previous.netProfit),
      icon: TrendingUp,
      iconBg: 'bg-amber-500 shadow-amber-500/30',
      stroke: '#F59E0B',
      fill: '#F59E0B',
      sparkData: series.map((s) => Math.max(0, s.netProfit)),
      subtitle: `Margin ${current.netMarginPercent.toFixed(1)}%`,
    },
    {
      label: 'Gelang Terjual',
      value: `${current.totalUnitsSold} pcs`,
      delta: calcDelta(current.totalUnitsSold, previous.totalUnitsSold),
      icon: Gem,
      iconBg: 'bg-sky-500 shadow-sky-500/30',
      stroke: '#0EA5E9',
      fill: '#0EA5E9',
      sparkData: series.map((s) => s.orders),
      subtitle: `Rata2 ${formatIDR(current.avgOrderValue)}`,
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5 flex flex-col justify-between gap-3.5 hover:shadow-md transition"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-full ${card.iconBg} text-white flex items-center justify-center shrink-0 shadow-md`}
              >
                <card.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-500 truncate">{card.label}</div>
                <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5 truncate">
                  {card.value}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 pt-1">
            <TrendDeltaBadge value={card.delta} subtitle={card.subtitle} />
            <MiniSparkline
              data={card.sparkData}
              strokeColor={card.stroke}
              fillColor={card.fill}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
