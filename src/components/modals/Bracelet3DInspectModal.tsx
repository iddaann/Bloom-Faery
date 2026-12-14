import React, { useState } from 'react';
import { RotateCw, ShoppingBag, Star } from 'lucide-react';
import { Modal } from '../common/Modal';
import type { Product } from '../../types';
import { Bracelet3DCanvas } from '../three/Bracelet3DCanvas';
import { METAL_PALETTE, STONE_PALETTE } from '../three/braceletBuilder';
import { formatIDR } from '../../lib/formatters';

interface Bracelet3DInspectModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart?: (product: Product) => void;
}

export const Bracelet3DInspectModal: React.FC<Bracelet3DInspectModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [autoRotate, setAutoRotate] = useState(true);

  if (!product) return null;

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.category} • SKU ${product.sku}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="grid md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 relative h-80 rounded-2xl bg-gradient-to-b from-[#FAF5F5] to-[#EFE4E6] border border-[#E6CFD3] overflow-hidden">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-6xl font-extrabold tracking-tighter text-[#C89EA4]/25 select-none">
              lunea
            </span>
          </div>
          <Bracelet3DCanvas
            config={{
              style: product.style3D,
              metal: product.metalFinish,
              stone: product.stoneColor,
              charm: product.charmType,
            }}
            autoRotate={autoRotate}
            enableZoom
          />
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 text-[11px] font-semibold text-slate-700 shadow-xs hover:bg-white transition"
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
            {autoRotate ? 'Putar Otomatis' : 'Mode Manual'}
          </button>
        </div>

        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold">
            <Star className="w-4 h-4 fill-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({product.reviewsCount} ulasan)</span>
          </div>

          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
            {formatIDR(product.price)}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">{product.description}</p>

          <div className="space-y-2 pt-1 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Material Logam</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full border border-slate-300"
                  style={{ backgroundColor: METAL_PALETTE[product.metalFinish].hex }}
                />
                {METAL_PALETTE[product.metalFinish].label}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Batu / Manik</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full border border-slate-300"
                  style={{ backgroundColor: STONE_PALETTE[product.stoneColor].hex }}
                />
                {STONE_PALETTE[product.stoneColor].label}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Stok Tersedia</span>
              <span className="font-bold text-emerald-600">{product.stock} pcs</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Tip: Geser & scroll pada area 3D untuk memperbesar detail gelang.
          </p>

          {onAddToCart && (
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="w-full py-3 rounded-full bg-[#B98B93] hover:bg-[#a6767e] text-white text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock > 0 ? 'Tambah ke Keranjang' : 'Stok Habis'}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
