import React, { useState } from 'react';
import { Check, Copy, Database, RefreshCw, ShieldCheck } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAppStore } from '../../hooks/useAppStore';

const SQL_QUICK_SNIPPET = `-- Jalankan isi lengkap file supabase/schema.sql di SQL Editor Supabase Anda
-- Mencakup tabel: products, sales, expenses, newsletter_subscribers + RLS + Realtime`;

export const SupabaseSetupModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const {
    supabaseConfig,
    supabaseConnected,
    realtimeSyncStatus,
    configureSupabase,
    syncFromSupabase,
    seedInitialProductsToSupabase,
  } = useAppStore();

  const [url, setUrl] = useState(supabaseConfig.url);
  const [anonKey, setAnonKey] = useState(supabaseConfig.anonKey);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    await configureSupabase({ url, anonKey });
    setSaving(false);
    setFeedback(
      url && anonKey
        ? 'Kredensial disimpan untuk sesi ini dan menyambungkan ke Supabase Realtime.'
        : 'Koneksi runtime dihapus. Aplikasi kembali ke Mode Preview.'
    );
  };

  const handleSeedProducts = async () => {
    setSeeding(true);
    const res = await seedInitialProductsToSupabase();
    setSeeding(false);
    if (res.error) {
      setFeedback(`Gagal seed produk: ${res.error}`);
    } else {
      setFeedback('6 produk gelang awal berhasil dimasukkan ke tabel products Supabase!');
    }
  };

  const handleCopyEnv = () => {
    navigator.clipboard.writeText(
      `VITE_SUPABASE_URL=${url || 'https://your-project.supabase.co'}\nVITE_SUPABASE_ANON_KEY=${anonKey || 'your-anon-key'}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Koneksi Supabase Cloud & Realtime"
      subtitle="Simpan seluruh pencatatan penjualan, pengeluaran, dan stok gelang di cloud PostgreSQL tanpa membebani memori internal perangkat."
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                Status:{' '}
                {realtimeSyncStatus === 'connected'
                  ? 'Terhubung & Realtime Aktif'
                  : supabaseConnected
                  ? 'Menghubungkan...'
                  : 'Mode Preview (Belum Terhubung)'}
              </div>
              <div className="text-xs text-slate-500">
                File skema database tersedia di <code className="text-blue-600">supabase/schema.sql</code>
              </div>
            </div>
          </div>
          {supabaseConnected && (
            <button
              type="button"
              onClick={() => syncFromSupabase()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Supabase Project URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xyzcompany.supabase.co"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Supabase Anon Public Key
            </label>
            <input
              type="password"
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 font-medium">
              {feedback}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan & Hubungkan Supabase'}
            </button>

            <button
              type="button"
              onClick={handleCopyEnv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Tersalin!' : 'Salin Format .env.local'}
            </button>

            {supabaseConnected && (
              <button
                type="button"
                onClick={handleSeedProducts}
                disabled={seeding}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {seeding ? 'Mengisi...' : 'Isi Katalog Gelang Awal'}
              </button>
            )}
          </div>
        </form>

        <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 text-xs font-mono leading-relaxed">
          <div className="text-slate-400 mb-1">{SQL_QUICK_SNIPPET}</div>
          <div>1. Buat project gratis di supabase.com</div>
          <div>2. Buka SQL Editor → tempel & jalankan file <strong>supabase/schema.sql</strong></div>
          <div>3. Isi <strong>.env.local</strong> atau form di atas → Login & data otomatis tersimpan di cloud!</div>
        </div>
      </div>
    </Modal>
  );
};
