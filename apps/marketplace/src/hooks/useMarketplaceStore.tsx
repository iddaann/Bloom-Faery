import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Bracelet3DConfig, CartItem, Product } from '@shared/types';
import { getSupabaseClient, isSupabaseConfigured, mapDbProduct } from '@shared/lib/supabase';
import { getLocalDateKey } from '@shared/lib/formatters';
import { createSeedProducts } from '@shared/data/seedData';

interface MarketplaceContextValue {
  products: Product[];
  loadingProducts: boolean;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, custom3D?: Bracelet3DConfig) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  checkoutCart: (
    customerName: string,
    notes: string
  ) => Promise<{ error: string | null; orderCode?: string }>;
  subscribeNewsletter: (email: string) => Promise<{ error: string | null }>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => createSeedProducts());
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  const fetchProducts = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    setLoadingProducts(true);
    try {
      const { data, error } = await client
        .from('products')
        .select('*')
        .order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        setProducts(data.map(mapDbProduct));
      }
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    fetchProducts();

    const channel = client
      .channel('lunea-storefront-products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [fetchProducts]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, custom3D?: Bracelet3DConfig) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity, custom3D: custom3D ?? item.custom3D }
              : item
          );
        }
        return [...prev, { product, quantity, custom3D }];
      });
    },
    []
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const checkoutCart = useCallback(
    async (customerName: string, notes: string) => {
      if (cart.length === 0) return { error: 'Keranjang belanja masih kosong.' };
      const orderCode = `#LN${Math.floor(10500 + Math.random() * 89000)}`;
      const todayKey = getLocalDateKey();
      const client = getSupabaseClient();

      if (client && isSupabaseConfigured()) {
        for (const item of cart) {
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(item.product.id);
          const customLabel = item.custom3D
            ? ` [3D: ${item.custom3D.metal}/${item.custom3D.stone}]`
            : '';
          const { error } = await client.from('sales').insert({
            user_id: item.product.userId ?? null,
            order_code: orderCode,
            record_date: todayKey,
            product_id: isUuid ? item.product.id : null,
            product_name: item.product.name + customLabel,
            customer_name: customerName || 'Pelanggan Marketplace',
            quantity: item.quantity,
            unit_price: item.product.price,
            unit_cost: item.product.costCogs,
            total_amount: item.product.price * item.quantity,
            total_cogs: item.product.costCogs * item.quantity,
            channel: 'Brand Store 3D',
            status: 'Diproses',
            notes,
          });
          if (error) {
            return { error: error.message };
          }
        }
      }

      setProducts((prev) =>
        prev.map((p) => {
          const ordered = cart.find((c) => c.product.id === p.id);
          return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity) } : p;
        })
      );
      setCart([]);
      return { error: null, orderCode };
    },
    [cart]
  );

  const subscribeNewsletter = useCallback(async (email: string) => {
    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('newsletter_subscribers').insert({ email });
      if (error && !error.message.includes('duplicate')) {
        return { error: error.message };
      }
    }
    return { error: null };
  }, []);

  return (
    <MarketplaceContext.Provider
      value={{
        products,
        loadingProducts,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        checkoutCart,
        subscribeNewsletter,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplaceStore(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplaceStore must be used inside MarketplaceProvider');
  return ctx;
}
