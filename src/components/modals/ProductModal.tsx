import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useAppStore } from '../../hooks/useAppStore';
import type { BraceletStyle3D, CharmType, MetalFinish, StoneColor } from '../../types';
import { Bracelet3DCanvas } from '../three/Bracelet3DCanvas';
import { formatIDR } from '../../lib/formatters';

export const ProductModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { addProduct } = useAppStore();

  const [sku, setSku] = useState(`LUN-${Math.floor(100 + Math.random() * 899)}`);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Natural Gemstone');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(175000);
  const [costCogs, setCostCogs] = useState(65000);
  const [stock, setStock] = useState(20);
  const [style3D, setStyle3D] = useState<BraceletStyle3D>('beaded');
  const [metalFinish, setMetalFinish] = useState<MetalFinish>('gold');
  const [stoneColor, setStoneColor] = useState<StoneColor>('rose-quartz');
  const [charmType, setCharmType] = useState<CharmType>('pearl-drop');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await addProduct({
      sku: sku.trim(),
      name: name.trim(),
      description:
        description.trim() || 'Gelang handmade Lunea Studio dengan detail premium dan nyaman dipakai.',
      category,
      price: Math.max(0, price),
      costCogs: Math.max(0, costCogs),
      stock: Math.max(0, stock),
      style3D,
      metalFinish,
      stoneColor,
      charmType,
      isFeatured: true,
    });
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Produk Gelang & Model 3D"
      subtitle="Produk baru otomatis tampil di Marketplace 3D dan pilihan pencatatan penjualan."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="grid md:grid-cols-12 gap-5">
        <div className="md:col-span-5 space-y-3">
          <div className="h-56 rounded-2xl bg-gradient-to-b from-[#FAF5F5] to-[#EFE4E6] border border-[#E6CFD3] overflow-hidden relative">
            <Bracelet3DCanvas
              config={{
                style: style3D,
                metal: metalFinish,
                stone: stoneColor,
                charm: charmType,
              }}
              enableZoom={false}
            />
            <span className="pointer-events-none absolute bottom-2 left-2.5 text-[10px] font-bold text-[#7A565D] bg-white/80 px-2 py-0.5 rounded-full">
              Live 3D Preview
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Model 3D</label>
              <select
                value={style3D}
                onChange={(e) => setStyle3D(e.target.value as BraceletStyle3D)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
              >
                <option value="beaded">Beaded Gem/Pearl</option>
                <option value="twisted-bangle">Twisted Bangle</option>
                <option value="charm-chain">Charm Chain</option>
                <option value="braided-silk">Braided Cord</option>
                <option value="fairy-tide">Fairy Tide — Lace & Pearl</option>
                <option value="dottie">Dottie — Polka Dot</option>
                <option value="rose-blossom">Rose Blossom — Floral</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Logam</label>
              <select
                value={metalFinish}
                onChange={(e) => setMetalFinish(e.target.value as MetalFinish)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
              >
                <option value="gold">18K Gold</option>
                <option value="rose-gold">Rose Gold</option>
                <option value="silver">Sterling Silver</option>
                <option value="obsidian-metal">Black Rhodium</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Batu/Manik</label>
              <select
                value={stoneColor}
                onChange={(e) => setStoneColor(e.target.value as StoneColor)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
              >
                <option value="rose-quartz">Rose Quartz</option>
                <option value="freshwater-pearl">Freshwater Pearl</option>
                <option value="emerald-jade">Emerald Jade</option>
                <option value="amethyst">Amethyst</option>
                <option value="obsidian">Obsidian Matte</option>
                <option value="champagne">Champagne</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Charm</label>
              <select
                value={charmType}
                onChange={(e) => setCharmType(e.target.value as CharmType)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
              >
                <option value="pearl-drop">Pearl Drop</option>
                <option value="heart">Heart</option>
                <option value="star">Star</option>
                <option value="solitaire">Solitaire</option>
                <option value="none">Tanpa Charm</option>
              </select>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Gelang</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Blush Moonstone"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stok Awal</label>
              <input
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Harga Jual (Rp)
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Modal HPP / Unit (Rp)
              </label>
              <input
                type="number"
                min={0}
                required
                value={costCogs}
                onChange={(e) => setCostCogs(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deskripsi Brand Store
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan material batu alam, ukuran, dan finishing gelang..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500">Profit Kotor per Unit:</span>
            <span className="font-bold text-emerald-600 tabular-nums">
              {formatIDR(price - costCogs)} (
              {price > 0 ? (((price - costCogs) / price) * 100).toFixed(0) : 0}%)
            </span>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              {saving ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
