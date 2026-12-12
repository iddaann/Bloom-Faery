import React from 'react';
import type { Product, SaleRecord } from '../../types';
import { computeBestSellingBracelets } from '../../lib/analytics';
import { formatIDR } from '../../lib/formatters';
import { METAL_PALETTE, STONE_PALETTE } from '../three/braceletBuilder';

interface BestSellersTableProps {
  sales: SaleRecord[];
  products: Product[];
  onViewAll: () => void;
}

export const BestSellersTable: React.FC<BestSellersTableProps> = ({
  sales,
  products,
  onViewAll,
}) => {
  const bestSellers = computeBestSellingBracelets(sales, products);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-xs p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-extrabold text-slate-900">Gelang Terlaris</h3>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-blue-600 hover:text-blue-700"
        >
          Lihat Produk →
        </button>
      </div>

      {bestSellers.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Belum ada penjualan gelang pada periode terpilih.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="pb-2.5 pr-2">#</th>
                <th className="pb-2.5 pr-3">Produk Gelang</th>
                <th className="pb-2.5 pr-3 text-right">Terjual</th>
                <th className="pb-2.5 text-right">Omzet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {bestSellers.map((item, idx) => {
                const stoneHex = item.product
                  ? STONE_PALETTE[item.product.stoneColor].hex
                  : '#E6B1BA';
                const metalHex = item.product
                  ? METAL_PALETTE[item.product.metalFinish].hex
                  : '#E7C16A';
                return (
                  <tr key={item.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 pr-2 font-bold text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${stoneHex}33, ${metalHex}44)`,
                          }}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border-2"
                            style={{ backgroundColor: stoneHex, borderColor: metalHex }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 truncate">{item.name}</div>
                          <div className="text-[10px] text-emerald-600 font-semibold">
                            Laba Kotor {formatIDR(item.profit)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold text-slate-700 tabular-nums">
                      {item.units} pcs
                    </td>
                    <td className="py-2.5 text-right font-extrabold text-slate-900 tabular-nums">
                      {formatIDR(item.revenue)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
