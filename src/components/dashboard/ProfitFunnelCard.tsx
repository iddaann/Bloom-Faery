import React from 'react';
import { ArrowRight, Banknote, Package, Receipt, Sparkles } from 'lucide-react';
import type { ProfitLossReport } from '../../types';
import { formatIDRCompact } from '../../lib/formatters';

interface ProfitFunnelCardProps {
  report: ProfitLossReport;
  periodLabel: string;
}

export const ProfitFunnelCard: React.FC<ProfitFunnelCardProps> = ({ report, periodLabel }) => {
  const cogsPct =
    report.grossRevenue > 0 ? (report.totalCogs / report.grossRevenue) * 100 : 0;
  const opsPct =
    report.grossRevenue > 0 ? (report.operatingExpenses / report.grossRevenue) * 100 : 0;

  const steps = [
    {
      label: 'Pendapatan Kotor',
      value: formatIDRCompact(report.grossRevenue),
      badge: '100% Omzet',
      badgeColor: 'text-blue-600',
      icon: Banknote,
      boxBg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Modal Gelang (HPP)',
      value: `-${formatIDRCompact(report.totalCogs)}`,
      badge: `${cogsPct.toFixed(1)}% dari omzet`,
      badgeColor: 'text-violet-600',
      icon: Package,
      boxBg: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Biaya Operasional',
      value: `-${formatIDRCompact(report.operatingExpenses)}`,
      badge: `${opsPct.toFixed(1)}% dari omzet`,
      badgeColor: 'text-amber-600',
      icon: Receipt,
      boxBg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Laba Bersih',
      value: formatIDRCompact(report.netProfit),
      badge: `Margin ${report.netMarginPercent.toFixed(1)}%`,
      badgeColor: report.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600',
      icon: Sparkles,
      boxBg:
        report.netProfit >= 0
          ? 'bg-emerald-50 text-emerald-600'
          : 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-extrabold text-slate-900">
          Alur Laba Rugi (Profit Funnel)
        </h3>
        <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600">
          {periodLabel}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
        {steps.map((step, idx) => (
          <div key={step.label} className="relative flex items-center gap-2">
            <div className="flex-1 p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 text-center space-y-1.5">
              <div
                className={`w-10 h-10 mx-auto rounded-xl ${step.boxBg} flex items-center justify-center`}
              >
                <step.icon className="w-5 h-5" />
              </div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
                {step.value}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">{step.label}</div>
              <div className={`text-[11px] font-bold ${step.badgeColor}`}>{step.badge}</div>
            </div>
            {idx < steps.length - 1 && (
              <ArrowRight className="hidden sm:block w-4 h-4 text-slate-300 shrink-0 -mr-1" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
