import React, { useState } from 'react';
import type { ExpenseRecord, ProfitLossReport, SaleRecord } from '../../types';
import { computeStatusBreakdown } from '../../lib/analytics';
import { formatIDRCompact } from '../../lib/formatters';

interface OrdersDonutCardProps {
  sales: SaleRecord[];
  expenses: ExpenseRecord[];
  report: ProfitLossReport;
  onViewAll: () => void;
}

const ORDER_COLORS: Record<string, string> = {
  Selesai: '#0EA5E9',
  Diproses: '#6366F1',
  Dikirim: '#F59E0B',
  Dibatalkan: '#F43F5E',
};

const EXPENSE_COLORS = ['#6366F1', '#3B82F6', '#F59E0B', '#10B981', '#EC4899', '#94A3B8'];

export const OrdersDonutCard: React.FC<OrdersDonutCardProps> = ({
  sales,
  report,
  onViewAll,
}) => {
  const [tab, setTab] = useState<'orders' | 'expenses'>('orders');

  const statusItems = computeStatusBreakdown(sales);
  const totalOrders = sales.length;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const activeSegments =
    tab === 'orders'
      ? statusItems.map((item) => ({
          label: item.status,
          valueText: String(item.count),
          percent: item.percent,
          color: ORDER_COLORS[item.status] ?? '#94A3B8',
          fraction: totalOrders > 0 ? item.count / totalOrders : 0,
        }))
      : report.expensesByCategory.map((cat, idx) => ({
          label: cat.category,
          valueText: formatIDRCompact(cat.amount),
          percent: Math.round(cat.percent),
          color: EXPENSE_COLORS[idx % EXPENSE_COLORS.length],
          fraction: report.operatingExpenses > 0 ? cat.amount / report.operatingExpenses : 0,
        }));

  let cumulativeOffset = 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-extrabold text-slate-900">
            {tab === 'orders' ? 'Ringkasan Order' : 'Pos Pengeluaran'}
          </h3>
          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-2 py-0.5 rounded-md transition ${
                tab === 'orders' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              Order
            </button>
            <button
              type="button"
              onClick={() => setTab('expenses')}
              className={`px-2 py-0.5 rounded-md transition ${
                tab === 'expenses' ? 'bg-white text-purple-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              Biaya
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-blue-600 hover:text-blue-700"
        >
          Detail →
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 my-1">
        <div className="relative w-32 h-32 shrink-0">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="16"
            />
            {activeSegments.map((seg) => {
              if (seg.fraction <= 0) return null;
              const dash = seg.fraction * circumference;
              const offset = -cumulativeOffset * circumference;
              cumulativeOffset += seg.fraction;
              return (
                <circle
                  key={seg.label}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="text-lg font-extrabold text-slate-900 tabular-nums leading-none">
              {tab === 'orders' ? totalOrders : formatIDRCompact(report.operatingExpenses)}
            </div>
            <div className="text-[10px] font-medium text-slate-400 mt-1">
              {tab === 'orders' ? 'Total Order' : 'Total Biaya'}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2 min-w-0">
          {activeSegments.length === 0 ? (
            <div className="text-xs text-slate-400">Belum ada catatan pada periode ini.</div>
          ) : (
            activeSegments.map((seg) => (
              <div
                key={seg.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="inline-flex items-center gap-2 text-slate-600 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate">{seg.label}</span>
                </span>
                <span className="inline-flex items-center gap-2 shrink-0 tabular-nums">
                  <strong className="text-slate-900">{seg.valueText}</strong>
                  <span className="text-slate-400 w-7 text-right">{seg.percent}%</span>
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
