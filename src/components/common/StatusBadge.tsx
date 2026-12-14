import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { OrderStatus } from '../../types';

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const styles: Record<OrderStatus, string> = {
    Selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Diproses: 'bg-blue-50 text-blue-700 border-blue-200',
    Dikirim: 'bg-amber-50 text-amber-700 border-amber-200',
    Dibatalkan: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const dotColors: Record<OrderStatus, string> = {
    Selesai: 'bg-emerald-500',
    Diproses: 'bg-blue-500',
    Dikirim: 'bg-amber-500',
    Dibatalkan: 'bg-rose-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status]}`} />
      {status}
    </span>
  );
};

export const TrendDeltaBadge: React.FC<{ value: number; subtitle?: string }> = ({
  value,
  subtitle = 'vs periode lalu',
}) => {
  const isPositive = value >= 0;
  return (
    <div className="flex flex-col leading-tight">
      <span
        className={`inline-flex items-center gap-1 text-xs font-bold ${
          isPositive ? 'text-emerald-600' : 'text-rose-600'
        }`}
      >
        {isPositive ? (
          <TrendingUp className="w-3.5 h-3.5" />
        ) : (
          <TrendingDown className="w-3.5 h-3.5" />
        )}
        {isPositive ? '+' : ''}
        {value.toFixed(1)}%
      </span>
      <span className="text-[11px] text-slate-400">{subtitle}</span>
    </div>
  );
};

export const SyncStatusPill: React.FC<{
  status: 'connected' | 'preview' | 'syncing' | 'error';
  onClick?: () => void;
}> = ({ status, onClick }) => {
  const map = {
    connected: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500 animate-live-dot',
      label: 'Supabase Realtime',
    },
    syncing: {
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      dot: 'bg-blue-500 animate-pulse',
      label: 'Menyinkronkan...',
    },
    preview: {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-500',
      label: 'Mode Preview (Lokal)',
    },
    error: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      dot: 'bg-rose-500',
      label: 'Koneksi Tertunda',
    },
  }[status];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition hover:opacity-85 ${map.bg}`}
      title="Klik untuk pengaturan koneksi Supabase"
    >
      <span className={`w-2 h-2 rounded-full ${map.dot}`} />
      <span>{map.label}</span>
    </button>
  );
};
