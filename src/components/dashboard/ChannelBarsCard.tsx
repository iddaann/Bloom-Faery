import React from 'react';
import type { SaleRecord } from '../../types';
import { computeChannelBreakdown } from '../../lib/analytics';

interface ChannelBarsCardProps {
  sales: SaleRecord[];
  onViewReport: () => void;
}

const BAR_GRADIENTS = [
  'from-blue-600 to-sky-400',
  'from-violet-600 to-purple-400',
  'from-amber-500 to-orange-400',
  'from-rose-500 to-pink-400',
  'from-emerald-500 to-teal-400',
];

export const ChannelBarsCard: React.FC<ChannelBarsCardProps> = ({ sales, onViewReport }) => {
  const channels = computeChannelBreakdown(sales).slice(0, 5);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5">
      <div className="flex items-center justify-between mb-3.5">
        <h3 className="text-sm font-extrabold text-slate-900">Sumber Penjualan</h3>
        <button
          type="button"
          onClick={onViewReport}
          className="text-xs font-bold text-blue-600 hover:text-blue-700"
        >
          Laporan →
        </button>
      </div>

      {channels.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          Belum ada data penjualan pada periode ini.
        </div>
      ) : (
        <div className="space-y-3">
          {channels.map((ch, idx) => (
            <div key={ch.channel} className="flex items-center gap-3">
              <div className="w-28 text-xs font-medium text-slate-600 truncate shrink-0">
                {ch.channel}
              </div>
              <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${
                    BAR_GRADIENTS[idx % BAR_GRADIENTS.length]
                  }`}
                  style={{ width: `${Math.max(8, ch.percent)}%` }}
                />
              </div>
              <div className="w-9 text-right text-xs font-bold text-slate-800 tabular-nums">
                {ch.percent}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
