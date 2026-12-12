import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Cloud,
  Database,
  Gem,
  Lock,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import { Bracelet3DCanvas } from '../components/three/Bracelet3DCanvas';
import { computeProfitLoss, filterExpensesByRange, filterSalesByRange } from '../lib/analytics';
import { formatDateLong, formatIDR, formatTimeClock } from '../lib/formatters';
import { SupabaseSetupModal } from '../components/modals/SupabaseSetupModal';

export const WelcomePage: React.FC = () => {
  const {
    setRoute,
    clock,
    products,
    sales,
    expenses,
    user,
    enterPreviewMode,
    realtimeSyncStatus,
  } = useAppStore();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [setupOpen, setSetupOpen] = useState(false);

  const featuredProducts = useMemo(() => products.slice(0, 4), [products]);
  const activeProduct = featuredProducts[selectedIdx] ?? products[0];

  const todayStats = useMemo(() => {
    const todaySales = filterSalesByRange(sales, clock.todayKey, clock.todayKey);
    const todayExpenses = filterExpensesByRange(expenses, clock.todayKey, clock.todayKey);
    return computeProfitLoss(todaySales, todayExpenses);
  }, [sales, expenses, clock.todayKey]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F7FF] via-[#F9FAFE] to-[#F7EFF2] text-slate-900 relative overflow-hidden">
      {/* Subtle decorative orbs matching Image 1 header ambiance */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-blue-400/15 blur-3xl" />
      <div className="pointer-events-none absolute top-24 -right-24 w-96 h-96 rounded-full bg-indigo-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-[#C89EA4]/20 blur-3xl" />

      {/* Top Navigation */}
      <header className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
              lunea<span className="text-blue-600">.studio</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-0.5">
              Bracelet Commerce & Profit Suite
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Live Realtime Clock Badge */}
          <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 border border-slate-200/80 shadow-xs text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-live-dot" />
            <span className="tabular-nums font-bold text-slate-900">
              {formatTimeClock(clock.now)}
            </span>
            <span className="text-slate-300">|</span>
            <span>{formatDateLong(clock.todayKey)}</span>
          </div>

          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-xs font-semibold text-slate-700 shadow-xs transition"
          >
            <Database className="w-3.5 h-3.5 text-blue-600" />
            {realtimeSyncStatus === 'connected' ? 'Supabase Connected' : 'Setup Supabase'}
          </button>

          <button
            type="button"
            onClick={() => setRoute('brand')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C89EA4] hover:bg-[#b58990] text-white text-xs font-bold tracking-wide transition shadow-sm"
          >
            <Gem className="w-3.5 h-3.5" />
            Brand & Marketplace 3D
          </button>

          <button
            type="button"
            onClick={() => setRoute(!user ? 'login' : user.role === 'admin' ? 'dashboard' : 'brand')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-md shadow-blue-600/20"
          >
            <Lock className="w-3.5 h-3.5" />
            {!user ? 'Login Seller' : user.role === 'admin' ? 'Buka Dashboard' : 'Buka Brand Profile'}
          </button>
        </div>
      </header>

      {/* Main Welcome Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy & Entry Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-indigo-100 shadow-xs text-[11px] font-bold tracking-[0.2em] uppercase text-indigo-600">
              <Sparkles className="w-3.5 h-3.5" />
              Sell • Analyze • Grow • Repeat
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 leading-[1.08]">
              Kelola Penjualan Gelang,{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-[#B98B93] bg-clip-text text-transparent">
                Laba Rugi & Katalog 3D
              </span>{' '}
              dalam Satu Platform.
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Catat penjualan harian, pantau pengeluaran bahan & operasional, lihat analisis laba
              rugi bersih secara <strong>realtime</strong>, telusuri catatan hari-hari sebelumnya
              lewat <strong>Supabase Cloud</strong>, dan tampilkan koleksi gelang Anda dalam{' '}
              <strong>3D interaktif</strong>.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setRoute(!user ? 'login' : user.role === 'admin' ? 'dashboard' : 'brand')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-lg shadow-blue-600/25 transition"
              >
                {!user ? 'Login Seller Dashboard' : user.role === 'admin' ? 'Masuk ke Seller Dashboard' : 'Lihat Brand Profile'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setRoute('brand')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FAF4F5] hover:bg-[#F3E6E8] text-[#5C4448] border border-[#DFC4C8] text-sm font-bold transition"
              >
                <Gem className="w-4 h-4 text-[#B98B93]" />
                Lihat Brand Profile 3D
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={() => enterPreviewMode('Emma Owner')}
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold transition"
                >
                  Coba Mode Preview
                </button>
              )}
            </div>

            {/* Live Today Quick Snapshot */}
            <div className="grid grid-cols-3 gap-3 pt-3">
              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-semibold text-slate-500">Penjualan Hari Ini</div>
                <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-1">
                  {formatIDR(todayStats.grossRevenue)}
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                  {todayStats.totalUnitsSold} gelang terjual
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-semibold text-slate-500">Pengeluaran Hari Ini</div>
                <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-1">
                  {formatIDR(todayStats.operatingExpenses)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Tercatat real-time</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-semibold text-slate-500">Laba Bersih Hari Ini</div>
                <div
                  className={`text-lg font-extrabold tabular-nums mt-1 ${
                    todayStats.netProfit >= 0 ? 'text-blue-600' : 'text-rose-600'
                  }`}
                >
                  {formatIDR(todayStats.netProfit)}
                </div>
                <div className="text-[11px] text-indigo-600 font-semibold mt-0.5">
                  Margin {todayStats.netMarginPercent.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Bracelet Showcase Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl bg-white/95 border border-slate-200/80 shadow-2xl shadow-indigo-950/10 p-5 sm:p-6">
              {/* Rhode-inspired subtle header strip inside 3D card */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B98B93]">
                    Three.js Interactive 3D Showcase
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                    {activeProduct?.name ?? 'Pearl Serenity Bracelet'}
                  </h2>
                </div>
                <div className="px-3 py-1 rounded-full bg-[#FAF2F3] border border-[#E6CFD3] text-xs font-bold text-[#7A565D]">
                  {formatIDR(activeProduct?.price ?? 185000)}
                </div>
              </div>

              {/* 3D Canvas Container */}
              <div className="relative h-80 sm:h-96 rounded-2xl bg-gradient-to-b from-[#FAF5F5] to-[#EFE4E6] border border-[#E8D5D8] overflow-hidden">
                {/* Giant watermark wordmark matching Rhode style */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="text-[5.5rem] sm:text-[7rem] font-extrabold tracking-tighter text-[#C89EA4]/35 select-none">
                    lunea
                  </span>
                </div>

                {activeProduct && (
                  <Bracelet3DCanvas
                    config={{
                      style: activeProduct.style3D,
                      metal: activeProduct.metalFinish,
                      stone: activeProduct.stoneColor,
                      charm: activeProduct.charmType,
                    }}
                    enableZoom={false}
                    autoRotate
                  />
                )}

                <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-[#6F5358]">
                  <span className="px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-xs">
                    Geser untuk memutar gelang 360°
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-xs">
                    Stok: {activeProduct?.stock ?? 0} pcs
                  </span>
                </div>
              </div>

              {/* Bracelet Variant Switcher */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {featuredProducts.map((prod, idx) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                        selectedIdx === idx
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {prod.name.split(' ').slice(0, 2).join(' ')}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setRoute('brand')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  Buka Marketplace 3D
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Highlight Feature Cards */}
        <section className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: CalendarClock,
              color: 'bg-blue-600 text-white',
              title: 'Update Harian Realtime',
              desc: 'Buku kas otomatis mengikuti jam & tanggal real-time serta menyimpan arsip hari-hari sebelumnya.',
            },
            {
              icon: BarChart3,
              color: 'bg-indigo-600 text-white',
              title: 'Analisis Laba Rugi Lengkap',
              desc: 'Hitung omzet kotor, HPP modal gelang, biaya operasional & iklan hingga margin laba bersih.',
            },
            {
              icon: Cloud,
              color: 'bg-emerald-600 text-white',
              title: 'Berbasis Supabase Cloud',
              desc: 'Data transaksi tersimpan aman di PostgreSQL Supabase dengan sinkronisasi real-time tanpa membebani memori internal.',
            },
            {
              icon: Gem,
              color: 'bg-[#B98B93] text-white',
              title: 'Brand Profile & Katalog 3D',
              desc: 'Etalase bergaya editorial mewah dengan preview gelang 3D Three.js yang langsung terhubung ke laporan penjualan.',
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="p-5 rounded-2xl bg-white/95 border border-slate-200/80 shadow-xs hover:shadow-md transition"
            >
              <div className={`w-10 h-10 rounded-xl ${feat.color} flex items-center justify-center mb-3.5`}>
                <feat.icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{feat.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1.5">{feat.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <SupabaseSetupModal open={setupOpen} onClose={() => setSetupOpen(false)} />
    </div>
  );
};
