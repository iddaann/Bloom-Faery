import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Database,
  Eye,
  EyeOff,
  Gem,
  Lock,
  Mail,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react';
import { useAppStore } from '../hooks/useAppStore';
import { formatDateLong, formatIDR, formatTimeClock } from '../lib/formatters';
import { computeProfitLoss, filterExpensesByRange, filterSalesByRange } from '../lib/analytics';
import { SupabaseSetupModal } from '../components/modals/SupabaseSetupModal';

export const LoginPage: React.FC = () => {
  const {
    setRoute,
    clock,
    sales,
    expenses,
    supabaseConnected,
    authLoading,
    signInWithSupabase,
    signUpWithSupabase,
    enterPreviewMode,
  } = useAppStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);

  const todayStats = computeProfitLoss(
    filterSalesByRange(sales, clock.todayKey, clock.todayKey),
    filterExpensesByRange(expenses, clock.todayKey, clock.todayKey)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!supabaseConnected) {
      setErrorMsg(
        'Supabase belum dikonfigurasi. Klik "Setup Supabase" di bawah untuk menghubungkan project Anda, atau masuk menggunakan Mode Preview.'
      );
      return;
    }

    if (mode === 'login') {
      const res = await signInWithSupabase(email, password);
      if (res.error) setErrorMsg(res.error);
    } else {
      const res = await signUpWithSupabase(email, password, fullName);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.needsVerification) {
        setInfoMsg('Akun terdaftar! Silakan cek inbox email Anda untuk verifikasi lalu login.');
        setMode('login');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto px-5 pt-6 pb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setRoute('welcome')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Welcome Page
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRoute('brand')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#C89EA4] text-xs font-semibold text-slate-700 transition"
          >
            <Gem className="w-3.5 h-3.5 text-[#B98B93]" />
            Brand & Marketplace 3D
          </button>
          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-xs font-semibold text-slate-700 transition"
          >
            <Database className="w-3.5 h-3.5 text-blue-600" />
            {supabaseConnected ? 'Supabase Aktif' : 'Setup Supabase'}
          </button>
        </div>
      </div>

      {/* Main Split Card */}
      <div className="flex-1 flex items-center justify-center p-5">
        <div className="max-w-5xl w-full grid lg:grid-cols-12 rounded-3xl bg-white border border-slate-200/80 shadow-2xl shadow-blue-950/10 overflow-hidden">
          {/* Left Visual Panel matching ShopNova Dashboard palette */}
          <div className="lg:col-span-6 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-300/15 blur-2xl" />

            <div className="relative z-10">
              <div className="flex items-center gap-2.5 mb-8">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-extrabold tracking-tight">lunea.studio</div>
                  <div className="text-[11px] text-blue-100">Seller Analytics & Ledger</div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-live-dot" />
                Realtime • {formatTimeClock(clock.now)}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Data Penjualan & Laba Rugi Gelang Anda Selalu Terjaga.
              </h2>
              <p className="text-sm text-blue-100 mt-3 leading-relaxed">
                Login dengan akun Supabase Anda untuk mengakses catatan penjualan harian, pengeluaran
                bahan, laporan laba rugi bersih, serta sinkronisasi otomatis dari Marketplace 3D.
              </p>
            </div>

            {/* Live Metric Preview Box */}
            <div className="relative z-10 mt-8 p-4 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 space-y-3">
              <div className="flex items-center justify-between text-xs text-blue-100">
                <span>Ringkasan Buku Hari Ini</span>
                <span className="font-semibold text-white">{formatDateLong(clock.todayKey)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white/10">
                  <div className="text-[11px] text-blue-100">Penjualan Hari Ini</div>
                  <div className="text-base font-extrabold tabular-nums mt-0.5">
                    {formatIDR(todayStats.grossRevenue)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/10">
                  <div className="text-[11px] text-blue-100">Laba Bersih</div>
                  <div className="text-base font-extrabold tabular-nums mt-0.5 text-emerald-200">
                    {formatIDR(todayStats.netProfit)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Auth Form */}
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <div className="flex gap-2 p-1 rounded-xl bg-slate-100 w-fit mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                    mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Masuk (Login)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                  }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                    mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Daftar Akun
                </button>
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900">
                {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Seller Baru'}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {supabaseConnected
                  ? 'Terhubung ke Supabase Auth & PostgreSQL Cloud.'
                  : 'Anda dapat menghubungkan Supabase atau langsung coba Mode Preview.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Pemilik / Studio
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Nadia • Lunea Studio"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@luneastudio.id"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {errorMsg}
                </div>
              )}

              {infoMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {authLoading
                  ? 'Memproses...'
                  : mode === 'login'
                  ? 'Masuk dengan Supabase Auth'
                  : 'Daftar & Mulai Mencatat'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-white text-slate-400 font-medium">atau</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => enterPreviewMode('Emma • Lunea Owner')}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Masuk Langsung via Mode Preview (Simulasi Data Harian)
              </button>

              <button
                type="button"
                onClick={() => setSetupOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold transition flex items-center justify-center gap-2"
              >
                <Database className="w-3.5 h-3.5 text-blue-600" />
                {supabaseConnected ? 'Ubah Konfigurasi Supabase' : 'Hubungkan Supabase Project Anda'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <SupabaseSetupModal open={setupOpen} onClose={() => setSetupOpen(false)} />
    </div>
  );
};
