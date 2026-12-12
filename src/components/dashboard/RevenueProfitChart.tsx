import React, { useMemo, useState } from 'react';
import { formatDayLabel, formatIDR, formatIDRCompact } from '../../lib/formatters';
import type { ProfitLossReport } from '../../types';

interface SeriesPoint {
  date: string;
  revenue: number;
  expenses: number;
  netProfit: number;
  orders: number;
}

interface RevenueProfitChartProps {
  series: SeriesPoint[];
  report: ProfitLossReport;
  daysSpan: number;
  onChangeDaysSpan: (days: number) => void;
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export const RevenueProfitChart: React.FC<RevenueProfitChartProps> = ({
  series,
  report,
  daysSpan,
  onChangeDaysSpan,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number>(Math.max(0, series.length - 1));

  const chart = useMemo(() => {
    const w = 660;
    const h = 235;
    const padL = 56;
    const padR = 18;
    const padT = 22;
    const padB = 30;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const allVals = series.flatMap((s) => [s.revenue, s.expenses, Math.max(0, s.netProfit), 100000]);
    const maxVal = Math.max(...allVals) * 1.15;

    const mapPoint = (idx: number, val: number) => {
      const x =
        series.length <= 1 ? padL + innerW / 2 : padL + (idx / (series.length - 1)) * innerW;
      const y = padT + innerH - (Math.max(0, val) / maxVal) * innerH;
      return { x, y };
    };

    const revPts = series.map((s, i) => mapPoint(i, s.revenue));
    const expPts = series.map((s, i) => mapPoint(i, s.expenses));
    const profitPts = series.map((s, i) => mapPoint(i, Math.max(0, s.netProfit)));

    const revPath = buildSmoothPath(revPts);
    const expPath = buildSmoothPath(expPts);
    const profitPath = buildSmoothPath(profitPts);
    const revArea =
      revPts.length > 0
        ? `${revPath} L ${revPts[revPts.length - 1].x.toFixed(1)} ${padT + innerH} L ${revPts[0].x.toFixed(1)} ${padT + innerH} Z`
        : '';

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      val: maxVal * t,
      y: padT + innerH - t * innerH,
    }));

    return { w, h, padL, padT, innerH, revPts, expPts, profitPts, revPath, expPath, profitPath, revArea, yTicks };
  }, [series]);

  const activeIdx = Math.min(hoverIdx, Math.max(0, series.length - 1));
  const activePoint = series[activeIdx];
  const activeCoord = chart.revPts[activeIdx];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5 sm:p-6 flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            Penjualan, Pengeluaran & Laba Bersih
          </h3>
          <div className="flex flex-wrap items-center gap-4 mt-1 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              Penjualan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Laba Bersih
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              Pengeluaran
            </span>
          </div>
        </div>

        <select
          value={daysSpan}
          onChange={(e) => onChangeDaysSpan(Number(e.target.value))}
          className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none"
        >
          <option value={7}>7 Hari Terakhir</option>
          <option value={14}>14 Hari Terakhir</option>
          <option value={30}>30 Hari Terakhir</option>
        </select>
      </div>

      {/* Interactive SVG Chart */}
      <div className="relative w-full">
        {activePoint && activeCoord && (
          <div className="mb-2 inline-flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs shadow-xs">
            <span className="font-bold text-slate-800">{formatDayLabel(activePoint.date)}</span>
            <span className="text-blue-600 font-bold tabular-nums">
              Omzet: {formatIDR(activePoint.revenue)}
            </span>
            <span className="text-purple-600 font-semibold tabular-nums">
              Biaya: {formatIDR(activePoint.expenses)}
            </span>
            <span
              className={`font-bold tabular-nums ${
                activePoint.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              Laba: {formatIDR(activePoint.netProfit)}
            </span>
          </div>
        )}

        <svg
          viewBox={`0 0 ${chart.w} ${chart.h}`}
          className="w-full h-56 sm:h-64 overflow-visible"
        >
          <defs>
            <linearGradient id="revFillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {chart.yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={chart.padL}
                y1={tick.y}
                x2={chart.w - 14}
                y2={tick.y}
                stroke="#F1F5F9"
                strokeWidth="1"
              />
              <text
                x={chart.padL - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {formatIDRCompact(tick.val)}
              </text>
            </g>
          ))}

          {/* Area + Lines */}
          <path d={chart.revArea} fill="url(#revFillGrad)" />
          <path
            d={chart.expPath}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <path
            d={chart.profitPath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={chart.revPath}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Vertical guide line & Hover nodes */}
          {activeCoord && (
            <line
              x1={activeCoord.x}
              y1={chart.padT}
              x2={activeCoord.x}
              y2={chart.padT + chart.innerH}
              stroke="#93C5FD"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {series.map((s, idx) => {
            const pt = chart.revPts[idx];
            if (!pt) return null;
            const showLabel =
              series.length <= 8 || idx === 0 || idx === series.length - 1 || idx % 3 === 0;
            return (
              <g key={s.date}>
                {showLabel && (
                  <text
                    x={pt.x}
                    y={chart.h - 6}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-medium"
                  >
                    {formatDayLabel(s.date)}
                  </text>
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === activeIdx ? 6 : 3.5}
                  className={
                    idx === activeIdx
                      ? 'fill-blue-600 stroke-white stroke-2'
                      : 'fill-blue-500/70 stroke-white stroke-1'
                  }
                />
                {/* Wide transparent hit area for easy hover */}
                <rect
                  x={pt.x - 16}
                  y={chart.padT}
                  width={32}
                  height={chart.innerH + 20}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIdx(idx)}
                  onClick={() => setHoverIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom 4 Summary Metrics matching Image 1 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 mt-2 border-t border-slate-100">
        <div>
          <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
            {formatIDR(report.grossRevenue)}
          </div>
          <div className="text-[11px] font-medium text-slate-400">Omzet Periode</div>
        </div>
        <div>
          <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
            {formatIDR(report.totalCogs)}
          </div>
          <div className="text-[11px] font-medium text-slate-400">Modal Gelang (HPP)</div>
        </div>
        <div>
          <div className="text-base sm:text-lg font-extrabold text-purple-600 tabular-nums">
            {formatIDR(report.operatingExpenses)}
          </div>
          <div className="text-[11px] font-medium text-slate-400">Biaya Operasional</div>
        </div>
        <div>
          <div
            className={`text-base sm:text-lg font-extrabold tabular-nums ${
              report.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {formatIDR(report.netProfit)}
          </div>
          <div className="text-[11px] font-medium text-slate-400">
            Laba Bersih ({report.netMarginPercent.toFixed(1)}%)
          </div>
        </div>
      </div>
    </div>
  );
};
