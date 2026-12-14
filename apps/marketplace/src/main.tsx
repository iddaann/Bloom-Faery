import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { MarketplaceProvider } from './hooks/useMarketplaceStore';
import { BrandMarketplacePage } from './pages/BrandMarketplacePage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MarketplaceProvider>
      <BrandMarketplacePage />
    </MarketplaceProvider>
  </StrictMode>
);
