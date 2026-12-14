import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import { filterExpensesByRange, resolveDateWindow } from '../lib/analytics';
import { formatDateShort, formatIDR } from '../lib/formatters';
import { DatePeriodBar } from '../components/dashboard/DatePeriodBar';

export const ExpensesPage: React.FC<{ onAddSale: () => void; onAddExpense: () => void }> = ({
  onAddSale,
  onAddExpense,
}) => {
  const { expenses, periodPreset, selectedDate, clock, searchQuery, deleteExpense } =
    useAppStore();

  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const windowRange = useMemo(
    () => resolveDateWindow(periodPreset, selectedDate, clock.todayKey),
    [periodPreset, selectedDate, clock.todayKey]
  );

  const filtered = useMemo(() => {
    return filterExpensesByRange(expenses, windowRange.startDate, windowRange.endDate)
      .filter((e) => (categoryFilter === 'ALL' ? true : e.category === categoryFilter))
      .filter((e) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.vendor.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.recordDate.localeCompare(a.recordDate));
  }, [expenses, windowRange, categoryFilter, searchQuery]);

  const totalAmount = filtered.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-5">
      <DatePeriodBar
        title="Pencatatan Pengeluaran"
        subtitle={`Pantau biaya bahan manik, kemasan, iklan, dan operasional untuk periode: ${windowRange.label}.`}
        onAddSale={onAddSale}
        onAddExpense={onAddExpense}
      />

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="text-xs font-semibold text-slate-500">Total Pengeluaran Periode</div>
          <div className="text-2xl font-extrabold text-purple-600 tabular-nums mt-1">
            {formatIDR(totalAmount)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="text-xs font-semibold text-slate-500">Jumlah Catatan Biaya</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {filtered.length} transaksi
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="text-xs font-semibold text-slate-500">Rata-rata Per Pengeluaran</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {formatIDR(filtered.length > 0 ? totalAmount / filtered.length : 0)}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              'ALL',
              'Bahan Baku & Manik',
              'Kemasan & Kotak',
              'Iklan & Endorse',
              'Ongkir & Logistik',
              'Operasional Studio',
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {cat === 'ALL' ? 'Semua Kategori' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Keterangan Pengeluaran</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Vendor & Metode</th>
                <th className="py-3 px-4 text-right">Nominal</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Belum ada catatan pengeluaran pada periode ini.
                  </td>
                </tr>
              ) : (
                filtered.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap">
                      {formatDateShort(exp.recordDate)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{exp.title}</div>
                      {exp.notes && <div className="text-[11px] text-slate-400">{exp.notes}</div>}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-semibold">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-700">{exp.vendor || '-'}</div>
                      <div className="text-[11px] text-slate-400">{exp.paymentMethod}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-rose-600 tabular-nums whitespace-nowrap">
                      -{formatIDR(exp.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteExpense(exp.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
