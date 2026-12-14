import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { useAppStore } from '../../hooks/useAppStore';
import type { ExpenseCategory, OrderStatus, PaymentMethod, SalesChannel } from '../../types';
import { formatIDR } from '../../lib/formatters';

interface TransactionModalProps {
  open: boolean;
  initialMode: 'sale' | 'expense';
  defaultDate?: string;
  onClose: () => void;
}

const CHANNELS: SalesChannel[] = [
  'Brand Store 3D',
  'Instagram Shop',
  'TikTok Shop',
  'Shopee',
  'WhatsApp Direct',
  'Pop-up Studio',
];

const STATUSES: OrderStatus[] = ['Selesai', 'Diproses', 'Dikirim', 'Dibatalkan'];

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Bahan Baku & Manik',
  'Kemasan & Kotak',
  'Iklan & Endorse',
  'Ongkir & Logistik',
  'Operasional Studio',
  'Lainnya',
];

const PAYMENT_METHODS: PaymentMethod[] = ['Transfer Bank', 'QRIS', 'E-Wallet', 'Tunai'];

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  initialMode,
  defaultDate,
  onClose,
}) => {
  const { products, clock, addSale, addExpense } = useAppStore();

  const [mode, setMode] = useState<'sale' | 'expense'>(initialMode);
  const [recordDate, setRecordDate] = useState(defaultDate || clock.todayKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sale fields
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [customProductName, setCustomProductName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(products[0]?.price ?? 150000);
  const [unitCost, setUnitCost] = useState(products[0]?.costCogs ?? 55000);
  const [channel, setChannel] = useState<SalesChannel>('Instagram Shop');
  const [status, setStatus] = useState<OrderStatus>('Selesai');
  const [saleNotes, setSaleNotes] = useState('');

  // Expense fields
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Bahan Baku & Manik');
  const [expAmount, setExpAmount] = useState(100000);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank');
  const [vendor, setVendor] = useState('');
  const [expNotes, setExpNotes] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setRecordDate(defaultDate || clock.todayKey);
      setError(null);
      if (products[0]) {
        setProductId(products[0].id);
        setUnitPrice(products[0].price);
        setUnitCost(products[0].costCogs);
      }
    }
  }, [open, initialMode, defaultDate, clock.todayKey, products]);

  const handleProductChange = (id: string) => {
    setProductId(id);
    const found = products.find((p) => p.id === id);
    if (found) {
      setUnitPrice(found.price);
      setUnitCost(found.costCogs);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (mode === 'sale') {
      const selectedProd = products.find((p) => p.id === productId);
      const productName =
        productId === 'custom'
          ? customProductName.trim() || 'Gelang Custom'
          : selectedProd?.name ?? 'Gelang Lunea';

      const res = await addSale({
        recordDate,
        productId: productId === 'custom' ? null : productId,
        productName,
        customerName: customerName.trim() || 'Pelanggan Langsung',
        quantity: Math.max(1, Number(quantity)),
        unitPrice: Math.max(0, Number(unitPrice)),
        unitCost: Math.max(0, Number(unitCost)),
        channel,
        status,
        notes: saleNotes.trim(),
      });
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      setCustomerName('');
      setSaleNotes('');
      setQuantity(1);
      onClose();
    } else {
      const res = await addExpense({
        recordDate,
        title: expTitle.trim() || expCategory,
        category: expCategory,
        amount: Math.max(0, Number(expAmount)),
        paymentMethod,
        vendor: vendor.trim(),
        notes: expNotes.trim(),
      });
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      setExpTitle('');
      setVendor('');
      setExpNotes('');
      onClose();
    }
  };

  const estimatedTotal = Math.max(1, quantity) * Math.max(0, unitPrice);
  const estimatedGrossProfit = estimatedTotal - Math.max(1, quantity) * Math.max(0, unitCost);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'sale' ? 'Catat Penjualan Gelang' : 'Catat Pengeluaran Usaha'}
      subtitle="Data otomatis tercatat pada tanggal terpilih dan langsung memperbarui analisis Laba Rugi."
    >
      <div className="space-y-4">
        {/* Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
          <button
            type="button"
            onClick={() => setMode('sale')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mode === 'sale' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            + Pemasukan / Penjualan
          </button>
          <button
            type="button"
            onClick={() => setMode('expense')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mode === 'expense' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            - Pengeluaran / Modal
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Pencatatan (Bisa Hari Ini atau Hari Sebelumnya)
            </label>
            <input
              type="date"
              required
              value={recordDate}
              max={clock.todayKey}
              onChange={(e) => setRecordDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {mode === 'sale' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Produk Gelang
                </label>
                <select
                  value={productId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatIDR(p.price)} • Stok {p.stock})
                    </option>
                  ))}
                  <option value="custom">+ Produk Custom / Lainnya</option>
                </select>
              </div>

              {productId === 'custom' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Gelang Custom
                  </label>
                  <input
                    type="text"
                    required
                    value={customProductName}
                    onChange={(e) => setCustomProductName(e.target.value)}
                    placeholder="Contoh: Gelang Nama Custom Emas"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Pembeli
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Nadia Kusuma"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jumlah (Qty)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Harga Jual / pcs (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Modal HPP / pcs (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={unitCost}
                    onChange={(e) => setUnitCost(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Channel Penjualan
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as SalesChannel)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {CHANNELS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as OrderStatus)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={saleNotes}
                  onChange={(e) => setSaleNotes(e.target.value)}
                  placeholder="Ukuran pergelangan, request gift box, dll."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500">Total Omzet:</span>{' '}
                  <strong className="text-slate-900 text-sm tabular-nums">
                    {formatIDR(estimatedTotal)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Estimasi Laba Kotor:</span>{' '}
                  <strong className="text-emerald-600 text-sm tabular-nums">
                    {formatIDR(estimatedGrossProfit)}
                  </strong>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan Pengeluaran
                </label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Contoh: Beli Manik Rose Quartz & Clasp 18K"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori Biaya
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Metode Pembayaran
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supplier / Vendor
                  </label>
                  <input
                    type="text"
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                    placeholder="Contoh: Toko Manik Jaya"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Tambahan
                </label>
                <input
                  type="text"
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  placeholder="No. invoice atau rincian qty"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2.5 rounded-xl text-white text-xs font-bold transition shadow-md ${
                mode === 'sale'
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                  : 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/20'
              }`}
            >
              {submitting
                ? 'Menyimpan...'
                : mode === 'sale'
                ? 'Simpan Penjualan'
                : 'Simpan Pengeluaran'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
