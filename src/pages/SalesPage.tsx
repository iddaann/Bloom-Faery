import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import {
  computeProfitLoss,
  filterSalesByRange,
  resolveDateWindow,
} from '../lib/analytics';
import { formatDateShort, formatIDR, formatTimeClock } from '../lib/formatters';
import { DatePeriodBar } from '../components/dashboard/DatePeriodBar';
import { OrderStatusBadge } from '../components/common/StatusBadge';
import type { OrderStatus } from '../types';

export const SalesPage: React.FC<{ onAddSale: () => void; onAddExpense: () => void }> = ({
  onAddSale,
  onAddExpense,
}) => {
  const {
    sales,
    periodPreset,
    selectedDate,
    clock,
    searchQuery,
    updateSaleStatus,
    deleteSale,
  } = useAppStore();

  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const windowRange = useMemo(
    () => resolveDateWindow(periodPreset, selectedDate, clock.todayKey),
    [periodPreset, selectedDate, clock.todayKey]
  );

  const filteredSales = useMemo(() => {
    return filterSalesByRange(sales, windowRange.startDate, windowRange.endDate)
      .filter((s) => (channelFilter === 'ALL' ? true : s.channel === channelFilter))
      .filter((s) => (statusFilter === 'ALL' ? true : s.status === statusFilter))
      .filter((s) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          s.productName.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.orderCode.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [sales, windowRange, channelFilter, statusFilter, searchQuery]);

  const summary = useMemo(() => computeProfitLoss(filteredSales, []), [filteredSales]);

  return (
    <div className="space-y-5">
      <DatePeriodBar
        title="Pencatatan Penjualan"
        subtitle={`Menampilkan catatan penjualan untuk periode: ${windowRange.label}.`}
        onAddSale={onAddSale}
        onAddExpense={onAddExpense}
      />

      {/* Quick Summary Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="text-xs font-semibold text-slate-500">Total Omzet Penjualan</div>
          <div className="text-2xl font-extrabold text-blue-600 tabular-nums mt-1">
            {formatIDR(summary.grossRevenue)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="text-xs font-semibold text-slate-500">Laba Kotor (Omzet - HPP)</div>
          <div className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
            {formatIDR(summary.grossProfit)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="text-xs font-semibold text-slate-500">Total Gelang Terjual</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {summary.totalUnitsSold} pcs{' '}
            <span className="text-xs font-medium text-slate-400">
              ({summary.totalOrders} order)
            </span>
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">Semua Channel</option>
              <option value="Brand Store 3D">Brand Store 3D</option>
              <option value="Instagram Shop">Instagram Shop</option>
              <option value="TikTok Shop">TikTok Shop</option>
              <option value="Shopee">Shopee</option>
              <option value="WhatsApp Direct">WhatsApp Direct</option>
              <option value="Pop-up Studio">Pop-up Studio</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">Semua Status</option>
              <option value="Selesai">Selesai</option>
              <option value="Diproses">Diproses</option>
              <option value="Dikirim">Dikirim</option>
              <option value="Dibatalkan">Dibatalkan</option>
            </select>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Menampilkan <strong>{filteredSales.length}</strong> transaksi
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                <th className="py-3 px-4">Order & Tanggal</th>
                <th className="py-3 px-4">Produk Gelang</th>
                <th className="py-3 px-4">Pembeli & Channel</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 px-4 text-right">Omzet</th>
                <th className="py-3 px-4 text-right">Laba Kotor</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Belum ada catatan penjualan pada periode/filter ini.
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold text-blue-600">{s.orderCode}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateShort(s.recordDate)} •{' '}
                        {formatTimeClock(new Date(s.createdAt)).slice(0, 5)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{s.productName}</div>
                      {s.notes && (
                        <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                          {s.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{s.customerName}</div>
                      <div className="text-[11px] text-slate-400">{s.channel}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {s.quantity}
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatIDR(s.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600 tabular-nums whitespace-nowrap">
                      {formatIDR(s.totalAmount - s.totalCogs)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <OrderStatusBadge status={s.status} />
                        <select
                          value={s.status}
                          onChange={(e) => updateSaleStatus(s.id, e.target.value as OrderStatus)}
                          aria-label="Ubah status"
                          className="text-[11px] border border-slate-200 rounded-lg px-1.5 py-1 bg-white text-slate-600"
                        >
                          <option value="Selesai">Selesai</option>
                          <option value="Diproses">Diproses</option>
                          <option value="Dikirim">Dikirim</option>
                          <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteSale(s.id)}
                        title="Hapus pencatatan"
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
