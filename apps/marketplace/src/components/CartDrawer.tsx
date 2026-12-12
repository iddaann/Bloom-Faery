import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { formatIDR } from '@shared/lib/formatters';
import { useMarketplaceStore } from '../hooks/useMarketplaceStore';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  successCode: string | null;
  onSuccessCode: (code: string | null) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  successCode,
  onSuccessCode,
}) => {
  const { cart, updateCartQty, removeFromCart, checkoutCart } = useMarketplaceStore();
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingOut(true);
    setErrorMsg(null);
    const res = await checkoutCart(customerName.trim() || 'Pelanggan Store', orderNotes.trim());
    setCheckingOut(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    if (res.orderCode) {
      onSuccessCode(res.orderCode);
      setCustomerName('');
      setOrderNotes('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F5] h-full shadow-2xl flex flex-col justify-between p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#E5D5D7]">
          <div>
            <h3 className="text-base font-extrabold tracking-wide uppercase text-[#2F2527]">
              Your Bag ({cartCount})
            </h3>
            <p className="text-[11px] text-[#8A6D72]">
              Pengiriman aman dengan hardbox velvet Lunea Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#7A5E63] hover:bg-[#EDE3E4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {successCode ? (
            <div className="p-6 rounded-2xl bg-white border border-emerald-200 text-center space-y-3 my-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <div className="text-base font-extrabold text-[#2F2527]">
                Terima Kasih! Pesanan Diterima
              </div>
              <div className="text-xs text-[#6B575A] leading-relaxed">
                Nomor Pesanan Anda: <strong className="text-[#9B6E76]">{successCode}</strong>
                <br />
                Tim Lunea Studio akan segera memproses dan mengemas gelang pilihan Anda.
              </div>
              <button
                type="button"
                onClick={() => {
                  onSuccessCode(null);
                  onClose();
                }}
                className="px-6 py-2.5 rounded-full bg-[#B98B93] hover:bg-[#a6767e] text-white text-xs font-bold tracking-wider uppercase transition"
              >
                Lanjutkan Belanja
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#8A6D72]">
              Keranjang belanja Anda masih kosong. Pilih koleksi gelang favorit Anda di etalase.
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="p-3.5 rounded-xl bg-white border border-[#E6D8DA] flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#2F2527] truncate">
                    {item.product.name}
                  </div>
                  <div className="text-[11px] text-[#8A6D72] tabular-nums">
                    {formatIDR(item.product.price)} / pcs
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 rounded-full bg-[#F4EEED] flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold tabular-nums w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                      className="w-6 h-6 rounded-full bg-[#F4EEED] flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="text-right space-y-2">
                  <div className="text-xs font-extrabold text-[#2F2527] tabular-nums">
                    {formatIDR(item.product.price * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && !successCode && (
          <form onSubmit={handleCheckout} className="pt-4 border-t border-[#E5D5D7] space-y-3">
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama Lengkap Penerima"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DECBD0] text-xs focus:outline-none"
            />
            <input
              type="text"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Ukuran pergelangan (cm) / ucapan hadiah (opsional)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DECBD0] text-xs focus:outline-none"
            />

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-between text-sm font-extrabold pt-1">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatIDR(cartTotal)}</span>
            </div>

            <button
              type="submit"
              disabled={checkingOut}
              className="w-full py-3 rounded-full bg-[#B98B93] hover:bg-[#a6767e] text-white text-xs font-bold tracking-[0.16em] uppercase transition"
            >
              {checkingOut ? 'Memproses Pesanan...' : 'Checkout Pesanan'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
