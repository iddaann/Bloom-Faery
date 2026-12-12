import React from 'react';
import type { SaleRecord } from '../../types';
import { formatDateShort, formatIDR, formatRelativeTime } from '../../lib/formatters';
import { OrderStatusBadge } from '../common/StatusBadge';

interface RecentActivityTableProps {
  sales: SaleRecord[];
  now: Date;
  onViewAll: () => void;
}

export const RecentActivityTable: React.FC<RecentActivityTableProps> = ({
  sales,
  now,
  onViewAll,
}) => {
  const recent = [...sales]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-extrabold text-slate-900">Transaksi Penjualan Terbaru</h3>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-blue-600 hover:text-blue-700"
        >
          Lihat Semua →
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Belum ada transaksi pada tanggal/periode ini.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="pb-2.5 pr-2">Order</th>
                <th className="pb-2.5 pr-2">Pembeli</th>
                <th className="pb-2.5 pr-2 text-right">Total</th>
                <th className="pb-2.5 pr-2">Status</th>
                <th className="pb-2.5 text-right">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {recent.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-2.5 pr-2 font-bold text-blue-600 tabular-nums whitespace-nowrap">
                    {sale.orderCode}
                  </td>
                  <td className="py-2.5 pr-2">
                    <div className="font-semibold text-slate-800 truncate max-w-[130px]">
                      {sale.customerName}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[130px]">
                      {sale.quantity}x {sale.productName}
                    </div>
                  </td>
                  <td className="py-2.5 pr-2 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatIDR(sale.totalAmount)}
                  </td>
                  <td className="py-2.5 pr-2 whitespace-nowrap">
                    <OrderStatusBadge status={sale.status} />
                  </td>
                  <td className="py-2.5 text-right text-[11px] text-slate-400 whitespace-nowrap">
                    <div>{formatRelativeTime(sale.createdAt, now)}</div>
                    <div className="text-[10px]">{formatDateShort(sale.recordDate)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
