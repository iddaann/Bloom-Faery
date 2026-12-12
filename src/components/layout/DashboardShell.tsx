import React, { useState } from 'react';
import { useAppStore } from '../../hooks/useAppStore';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { TransactionModal } from '../modals/TransactionModal';
import { SupabaseSetupModal } from '../modals/SupabaseSetupModal';
import { DashboardOverviewPage } from '../../pages/DashboardOverviewPage';
import { SalesPage } from '../../pages/SalesPage';
import { ExpensesPage } from '../../pages/ExpensesPage';
import { ProfitLossPage } from '../../pages/ProfitLossPage';
import { ProductsPage } from '../../pages/ProductsPage';

export const DashboardShell: React.FC = () => {
  const { dashboardTab, selectedDate, periodPreset, clock } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [txModal, setTxModal] = useState<{ open: boolean; mode: 'sale' | 'expense' }>({
    open: false,
    mode: 'sale',
  });

  const activeDefaultDate =
    periodPreset === 'custom-date' ? selectedDate : clock.todayKey;

  const openAddSale = () => setTxModal({ open: true, mode: 'sale' });
  const openAddExpense = () => setTxModal({ open: true, mode: 'expense' });

  return (
    <div className="dashboard-theme min-h-screen bg-[#FAF7F5] flex">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSetup={() => setSetupOpen(true)}
        onOpenNewTransaction={openAddSale}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSetup={() => setSetupOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {dashboardTab === 'overview' && (
            <DashboardOverviewPage onAddSale={openAddSale} onAddExpense={openAddExpense} />
          )}
          {dashboardTab === 'sales' && (
            <SalesPage onAddSale={openAddSale} onAddExpense={openAddExpense} />
          )}
          {dashboardTab === 'expenses' && (
            <ExpensesPage onAddSale={openAddSale} onAddExpense={openAddExpense} />
          )}
          {dashboardTab === 'profit-loss' && (
            <ProfitLossPage onAddSale={openAddSale} onAddExpense={openAddExpense} />
          )}
          {dashboardTab === 'products' && <ProductsPage />}
        </main>
      </div>

      <TransactionModal
        open={txModal.open}
        initialMode={txModal.mode}
        defaultDate={activeDefaultDate}
        onClose={() => setTxModal((t) => ({ ...t, open: false }))}
      />

      <SupabaseSetupModal open={setupOpen} onClose={() => setSetupOpen(false)} />
    </div>
  );
};
