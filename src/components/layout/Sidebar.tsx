import React from 'react';
import {
  BarChart3,
  ChevronRight,
  Database,
  Gem,
  Instagram,
  Layers,
  LayoutDashboard,
  Plus,
  Receipt,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import type { DashboardTab } from '../../types';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSetup: () => void;
  onOpenNewTransaction: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  onOpenSetup,
  onOpenNewTransaction,
}) => {
  const { dashboardTab, setDashboardTab, setRoute, supabaseConnected } = useAppStore();

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sales', label: 'Penjualan', icon: ShoppingCart },
    { id: 'expenses', label: 'Pengeluaran', icon: Receipt },
    { id: 'profit-loss', label: 'Laba Rugi & Analisis', icon: BarChart3 },
    { id: 'products', label: 'Produk Gelang', icon: Gem },
  ];

  const handleTabClick = (tab: DashboardTab) => {
    setDashboardTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 shrink-0 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Brand Logo matching ShopNova */}
          <div className="flex items-center justify-between px-2 pt-1">
            <button
              type="button"
              onClick={() => setRoute('welcome')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight text-slate-900 group-hover:text-blue-600 transition">
                  LuneaNova
                </div>
                <div className="text-[10px] font-medium text-slate-400">Bracelet Ledger</div>
              </div>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Main Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = dashboardTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition ${
                    active
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <item.icon
                      className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-400'}`}
                    />
                    {item.label}
                  </span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 ${active ? 'text-blue-500' : 'text-slate-300'}`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Sales Channels Section matching Image 1 */}
          <div className="pt-2 border-t border-slate-100">
            <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Sales Channels
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setRoute('brand')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-[#FAF2F3] hover:text-[#7A565D] transition"
              >
                <span className="flex items-center gap-3">
                  <Store className="w-4 h-4 text-[#B98B93]" />
                  Brand Store 3D
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5E7E9] text-[#8E5B64]">
                  3D
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('sales')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
              >
                <Instagram className="w-4 h-4 text-slate-400" />
                Social Commerce
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('sales')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
              >
                <Layers className="w-4 h-4 text-slate-400" />
                Marketplaces
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenSetup();
                  onCloseMobile();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Pengaturan Supabase
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Cloud Sync / Quick Entry Card matching Image 1's Upgrade to Pro card */}
        <div className="p-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#EFF4FF] to-[#E8ECFF] border border-blue-100 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
              <Database className="w-4 h-4 text-blue-600" />
              {supabaseConnected ? 'Supabase Cloud Aktif' : 'Buku Kas Harian'}
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {supabaseConnected
                ? 'Semua penjualan & pengeluaran tersinkronisasi real-time tanpa memori internal.'
                : 'Catat penjualan & pengeluaran harian lalu sambungkan ke Supabase Cloud.'}
            </p>
            <button
              type="button"
              onClick={onOpenNewTransaction}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Catat Transaksi
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
