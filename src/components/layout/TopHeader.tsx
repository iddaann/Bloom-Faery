import React, { useState } from 'react';
import { Bell, LogOut, Menu, Search, Store } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { formatDateShort, formatTimeClock } from '../../lib/formatters';
import { SyncStatusPill } from '../common/StatusBadge';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
  onOpenSetup: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileMenu, onOpenSetup }) => {
  const {
    searchQuery,
    setSearchQuery,
    clock,
    realtimeSyncStatus,
    notifications,
    markAllNotificationsRead,
    user,
    signOut,
    setRoute,
  } = useAppStore();

  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search Input matching Image 1 */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari gelang, pembeli, pengeluaran, SKU..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100/80 border border-transparent focus:bg-white focus:border-blue-300 focus:outline-none text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 transition"
          />
        </div>
      </div>

      {/* Right Tools: Realtime Clock, Sync Pill, Brand Store button, Notifications, User */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-live-dot" />
          <span className="font-bold text-slate-800 tabular-nums">
            {formatTimeClock(clock.now)}
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-600 font-medium">{formatDateShort(clock.todayKey)}</span>
        </div>

        <div className="hidden sm:block">
          <SyncStatusPill status={realtimeSyncStatus} onClick={onOpenSetup} />
        </div>

        <button
          type="button"
          onClick={() => setRoute('brand')}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF2F3] hover:bg-[#F3E3E6] text-[#7A565D] border border-[#E5CCD0] text-xs font-bold transition"
        >
          <Store className="w-3.5 h-3.5" />
          Marketplace 3D
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              markAllNotificationsRead();
            }}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
            aria-label="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-30">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">Aktivitas Realtime</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] text-blue-600 font-semibold"
                >
                  Tutup
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 mt-1">
                {notifications.map((n) => (
                  <div key={n.id} className="py-2.5 px-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{n.title}</span>
                      <span className="text-[10px] text-slate-400 tabular-nums">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{n.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill matching Image 1 */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center">
            {(user?.fullName ?? 'L').charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-xs font-bold text-slate-900">{user?.fullName ?? 'Owner Lunea'}</div>
            <div className="text-[10px] text-slate-400">{user?.role ?? 'Store Manager'}</div>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            title="Keluar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
