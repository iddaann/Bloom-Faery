import React from 'react';
import { Calendar, MinusCircle, PlusCircle } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import type { PeriodPreset } from '../../types';
import { formatDateShort } from '../../lib/formatters';

interface DatePeriodBarProps {
  title: string;
  subtitle: string;
  onAddSale: () => void;
  onAddExpense: () => void;
}

export const DatePeriodBar: React.FC<DatePeriodBarProps> = ({
  title,
  subtitle,
  onAddSale,
  onAddExpense,
}) => {
  const { periodPreset, setPeriodPreset, selectedDate, setSelectedDate, clock } = useAppStore();

  const presets: Array<{ id: PeriodPreset; label: string }> = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'yesterday', label: 'Kemarin' },
    { id: '7d', label: '7 Hari' },
    { id: '30d', label: '30 Hari' },
    { id: 'all', label: 'Semua' },
  ];

  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
          {periodPreset === 'today' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-live-dot" />
              Hari Ini • {formatDateShort(clock.todayKey)}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Preset Switcher + Historical Date Picker */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-slate-200/90 shadow-xs">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriodPreset(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                periodPreset === p.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {p.label}
            </button>
          ))}

          <div className="flex items-center gap-1.5 pl-2 pr-1.5 py-1 border-l border-slate-200">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              max={clock.todayKey}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedDate(e.target.value);
                  setPeriodPreset('custom-date');
                }
              }}
              aria-label="Pilih tanggal sebelumnya"
              className={`text-xs font-semibold bg-transparent focus:outline-none cursor-pointer ${
                periodPreset === 'custom-date' ? 'text-blue-600' : 'text-slate-600'
              }`}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onAddSale}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition"
        >
          <PlusCircle className="w-4 h-4" />
          Catat Penjualan
        </button>

        <button
          type="button"
          onClick={onAddExpense}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold shadow-xs transition"
        >
          <MinusCircle className="w-4 h-4" />
          Catat Pengeluaran
        </button>
      </div>
    </div>
  );
};
