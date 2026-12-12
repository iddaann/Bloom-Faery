import React from 'react';
import { AppProvider, useAppStore } from './hooks/useAppStore';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { DashboardShell } from './components/layout/DashboardShell';
import { BrandMarketplacePage } from './pages/BrandMarketplacePage';

const AppRouter: React.FC = () => {
  const { route, user, authLoading } = useAppStore();

  if (authLoading) return <div className="min-h-screen grid place-items-center bg-[#FAF7F5] text-[#7A565D] text-sm">Memeriksa sesi dan hak akses...</div>;

  if (route === 'dashboard' && (!user || user.role !== 'admin')) return <BrandMarketplacePage />;

  if (route === 'welcome') {
    return <WelcomePage />;
  }

  if (route === 'brand') {
    return <BrandMarketplacePage />;
  }

  if (route === 'login' || (route === 'dashboard' && !user)) {
    return <LoginPage />;
  }

  return <DashboardShell />;
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
