import React, { useMemo } from 'react';
import { CalendarDays, Download, FileSpreadsheet } from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import {
  buildDailyLedger,
  computeProfitLoss,
  filterExpensesByRange,
  filterSalesByRange,
  resolveDateWindow,
} from '../lib/analytics';
import { formatDateLong, formatDateShort, formatIDR } from '../lib/formatters';
import { DatePeriodBar } from '../components/dashboard/DatePeriodBar';

export const ProfitLossPage: React.FC<{ onAddSale: () => void; onAddExpense: () => void }> = ({
  onAddSale,
  onAddExpense,
}) => {
  const {
    sales,
    expenses,
    periodPreset,
    setPeriodPreset,
    setSelectedDate,
    selectedDate,
    clock,
  } = useAppStore();

  const windowRange = useMemo(
    () => resolveDateWindow(periodPreset, selectedDate, clock.todayKey),
    [periodPreset, selectedDate, clock.todayKey]
  );

  const periodSales = useMemo(
    () => filterSalesByRange(sales, windowRange.startDate, windowRange.endDate),
    [sales, windowRange]
  );

  const periodExpenses = useMemo(
    () => filterExpensesByRange(expenses, windowRange.startDate, windowRange.endDate),
    [expenses, windowRange]
  );

  const report = useMemo(
    () => computeProfitLoss(periodSales, periodExpenses),
    [periodSales, periodExpenses]
  );

  const dailyLedger = useMemo(() => buildDailyLedger(sales, expenses, 30), [sales, expenses]);

  const handleExportCsv = () => {
    const header = [
      'Tanggal',
      'Jumlah Order',
      'Gelang Terjual',
      'Pendapatan Kotor',
      'HPP Modal',
      'Laba Kotor',
      'Biaya Operasional',
      'Laba Bersih',
      'Margin (%)',
    ];
    const rows = dailyLedger.map((d) => [
      d.date,
      d.salesCount,
      d.unitsSold,
      d.revenue,
      d.cogs,
      d.grossProfit,
      d.expenses,
      d.netProfit,
      d.marginPercent.toFixed(1),
    ]);
    const csvContent = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lunea-laba-rugi-${clock.todayKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <DatePeriodBar
        title="Analisis & Laporan Laba Rugi"
        subtitle="Laporan laba rugi menyeluruh (Omzet, HPP, Beban Operasional, Net Profit) serta buku rekap harian dari hari ke hari."
        onAddSale={onAddSale}
        onAddExpense={onAddExpense}
      />

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Formal Income Statement / Laba Rugi */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                Laporan Laba Rugi
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Periode: {windowRange.label}</p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">
                Pendapatan Penjualan ({report.totalOrders} order)
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {formatIDR(report.grossRevenue)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">
                (-) Harga Pokok Penjualan (HPP Gelang)
              </span>
              <span className="font-semibold text-rose-600 tabular-nums">
                -{formatIDR(report.totalCogs)}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5 border-y border-slate-100 bg-slate-50/70 px-3 rounded-xl">
              <span className="font-bold text-slate-800">
                Laba Kotor (Margin {report.grossMarginPercent.toFixed(1)}%)
              </span>
              <span className="font-extrabold text-blue-600 tabular-nums">
                {formatIDR(report.grossProfit)}
              </span>
            </div>

            <div className="pt-1">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Rincian Beban Operasional
              </div>
              {report.expensesByCategory.length === 0 ? (
                <div className="text-xs text-slate-400 italic">
                  Tidak ada beban operasional tercatat pada periode ini.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {report.expensesByCategory.map((cat) => (
                    <div key={cat.category} className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">
                        • {cat.category} ({cat.percent.toFixed(0)}%)
                      </span>
                      <span className="font-semibold text-rose-600 tabular-nums">
                        -{formatIDR(cat.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-slate-600 font-medium">Total Beban Operasional</span>
              <span className="font-bold text-purple-600 tabular-nums">
                -{formatIDR(report.operatingExpenses)}
              </span>
            </div>

            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                report.netProfit >= 0
                  ? 'bg-emerald-50/80 border-emerald-200'
                  : 'bg-rose-50/80 border-rose-200'
              }`}
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {report.netProfit >= 0 ? 'Laba Bersih (Net Profit)' : 'Rugi Bersih (Net Loss)'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Net Margin: {report.netMarginPercent.toFixed(1)}%
                </div>
              </div>
              <div
                className={`text-2xl font-extrabold tabular-nums ${
                  report.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {formatIDR(report.netProfit)}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Ledger Archive (Hari Ini & Hari-Hari Sebelumnya) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-indigo-600" />
                Buku Rekap Harian (Hari Ini & Hari Sebelumnya)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik baris tanggal mana saja untuk meninjau detail transaksi pada hari tersebut.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-3 text-right">Order</th>
                  <th className="py-3 px-3 text-right">Penjualan</th>
                  <th className="py-3 px-3 text-right">HPP + Biaya</th>
                  <th className="py-3 px-4 text-right">Laba Bersih</th>
                  <th className="py-3 px-3 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {dailyLedger.map((day) => {
                  const isToday = day.date === clock.todayKey;
                  const isSelected =
                    (periodPreset === 'custom-date' && selectedDate === day.date) ||
                    (periodPreset === 'today' && isToday);
                  return (
                    <tr
                      key={day.date}
                      onClick={() => {
                        setSelectedDate(day.date);
                        setPeriodPreset(isToday ? 'today' : 'custom-date');
                      }}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          {formatDateShort(day.date)}
                          {isToday && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                              Hari Ini
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatDateLong(day.date).split(',')[0]}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700 tabular-nums">
                        {day.salesCount} ({day.unitsSold} pcs)
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatIDR(day.revenue)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-rose-600 tabular-nums whitespace-nowrap">
                        -{formatIDR(day.cogs + day.expenses)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-extrabold tabular-nums whitespace-nowrap ${
                          day.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {formatIDR(day.netProfit)}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-600 tabular-nums">
                        {day.marginPercent.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
