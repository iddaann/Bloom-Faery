import React, { useMemo, useState } from 'react';
import { Box, Eye, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import { formatIDR } from '../lib/formatters';
import { METAL_PALETTE, STONE_PALETTE } from '../components/three/braceletBuilder';
import { ProductModal } from '../components/modals/ProductModal';
import { Bracelet3DInspectModal } from '../components/modals/Bracelet3DInspectModal';
import type { Product } from '../types';

export const ProductsPage: React.FC = () => {
  const { products, searchQuery, updateProduct, deleteProduct, addToCart, setRoute } =
    useAppStore();

  const [addOpen, setAddOpen] = useState(false);
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Katalog & Stok Gelang 3D
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola harga jual, modal HPP, stok, serta tampilan model 3D untuk Brand Store Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRoute('brand')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF2F3] hover:bg-[#F3E2E5] text-[#7A565D] border border-[#E6CFD3] text-xs font-bold transition"
          >
            <Box className="w-4 h-4" />
            Lihat di Brand Store
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Gelang Baru
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((prod) => {
          const metalHex = METAL_PALETTE[prod.metalFinish].hex;
          const stoneHex = STONE_PALETTE[prod.stoneColor].hex;
          const margin = prod.price > 0 ? ((prod.price - prod.costCogs) / prod.price) * 100 : 0;

          return (
            <div
              key={prod.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl border border-slate-200 flex items-center justify-center shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${stoneHex}35, ${metalHex}40)`,
                      }}
                    >
                      <span
                        className="w-5 h-5 rounded-full border-2 shadow-xs"
                        style={{ backgroundColor: stoneHex, borderColor: metalHex }}
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-blue-600">{prod.sku}</div>
                      <h3 className="text-sm font-extrabold text-slate-900">{prod.name}</h3>
                      <div className="text-[11px] text-slate-400">{prod.category}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInspectProduct(prod)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 transition"
                  >
                    <Eye className="w-3 h-3" />
                    3D
                  </button>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2">{prod.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400">Harga Jual</div>
                    <div className="font-extrabold text-slate-900 tabular-nums">
                      {formatIDR(prod.price)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Modal HPP</div>
                    <div className="font-semibold text-slate-600 tabular-nums">
                      {formatIDR(prod.costCogs)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Margin</div>
                    <div className="font-bold text-emerald-600 tabular-nums">
                      {margin.toFixed(0)}%
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 font-medium">Stok:</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(prod.id, { stock: Math.max(0, prod.stock - 1) })
                      }
                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
                    >
                      -
                    </button>
                    <span className="font-extrabold text-slate-900 tabular-nums w-6 text-center">
                      {prod.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateProduct(prod.id, { stock: prod.stock + 1 })}
                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteProduct(prod.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Hapus produk"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ProductModal open={addOpen} onClose={() => setAddOpen(false)} />
      <Bracelet3DInspectModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        onAddToCart={(p) => {
          addToCart(p, 1);
          setRoute('brand');
        }}
      />
    </div>
  );
};
