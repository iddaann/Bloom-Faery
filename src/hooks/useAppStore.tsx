import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppRoute,
  AuthUser,
  Bracelet3DConfig,
  CartItem,
  DashboardTab,
  ExpenseRecord,
  NotificationItem,
  OrderStatus,
  PeriodPreset,
  Product,
  SaleRecord,
  SupabaseRuntimeConfig,
} from '../types';
import {
  getRuntimeSupabaseConfig,
  getSupabaseClient,
  isSupabaseConfigured,
  saveRuntimeSupabaseConfig,
} from '../lib/supabase';
import { createSeedExpenses, createSeedProducts, createSeedSales } from '../data/seedData';
import { formatIDR, formatTimeClock, getLocalDateKey } from '../lib/formatters';
import { useRealtimeClock, type RealtimeClockState } from './useRealtimeClock';

interface NewSaleInput {
  recordDate: string;
  productId: string | null;
  productName: string;
  customerName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  channel: SaleRecord['channel'];
  status: OrderStatus;
  notes: string;
}

interface NewExpenseInput {
  recordDate: string;
  title: string;
  category: ExpenseRecord['category'];
  amount: number;
  paymentMethod: ExpenseRecord['paymentMethod'];
  vendor: string;
  notes: string;
}

interface NewProductInput {
  sku: string;
  name: string;
  description: string;
  category: string;
  price: number;
  costCogs: number;
  stock: number;
  style3D: Product['style3D'];
  metalFinish: Product['metalFinish'];
  stoneColor: Product['stoneColor'];
  charmType: Product['charmType'];
  isFeatured: boolean;
}

interface AppContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  dashboardTab: DashboardTab;
  setDashboardTab: (tab: DashboardTab) => void;
  clock: RealtimeClockState;
  periodPreset: PeriodPreset;
  setPeriodPreset: (preset: PeriodPreset) => void;
  selectedDate: string;
  setSelectedDate: (dateKey: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Auth & Supabase Cloud
  user: AuthUser | null;
  authLoading: boolean;
  supabaseConnected: boolean;
  supabaseConfig: SupabaseRuntimeConfig;
  realtimeSyncStatus: 'connected' | 'preview' | 'syncing' | 'error';
  lastSyncAt: string;
  configureSupabase: (config: SupabaseRuntimeConfig) => Promise<void>;
  signInWithSupabase: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithSupabase: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: string | null; needsVerification?: boolean }>;
  enterPreviewMode: (displayName?: string) => void;
  signOut: () => Promise<void>;
  syncFromSupabase: () => Promise<void>;
  seedInitialProductsToSupabase: () => Promise<{ error: string | null }>;

  // Core Business Data
  products: Product[];
  sales: SaleRecord[];
  expenses: ExpenseRecord[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;

  // Mutations
  addSale: (input: NewSaleInput) => Promise<{ error: string | null }>;
  updateSaleStatus: (saleId: string, status: OrderStatus) => Promise<void>;
  deleteSale: (saleId: string) => Promise<void>;
  addExpense: (input: NewExpenseInput) => Promise<{ error: string | null }>;
  deleteExpense: (expenseId: string) => Promise<void>;
  addProduct: (input: NewProductInput) => Promise<{ error: string | null }>;
  updateProduct: (productId: string, patch: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  // Brand Store & Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, custom3D?: Bracelet3DConfig) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkoutCart: (customerName: string, notes: string) => Promise<{ error: string | null; orderCode?: string }>;
  subscribeNewsletter: (email: string) => Promise<{ error: string | null }>;
}

const AppContext = createContext<AppContextValue | null>(null);

function mapDbProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    userId: row.user_id ? String(row.user_id) : null,
    sku: String(row.sku ?? ''),
    name: String(row.name ?? ''),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'Beaded Pearl'),
    price: Number(row.price ?? 0),
    costCogs: Number(row.cost_cogs ?? 0),
    stock: Number(row.stock ?? 0),
    rating: Number(row.rating ?? 4.9),
    reviewsCount: Number(row.reviews_count ?? 0),
    style3D: (row.style_3d as Product['style3D']) ?? 'beaded',
    metalFinish: (row.metal_finish as Product['metalFinish']) ?? 'gold',
    stoneColor: (row.stone_color as Product['stoneColor']) ?? 'rose-quartz',
    charmType: (row.charm_type as Product['charmType']) ?? 'pearl-drop',
    isFeatured: Boolean(row.is_featured),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapDbSale(row: Record<string, unknown>): SaleRecord {
  return {
    id: String(row.id),
    orderCode: String(row.order_code ?? '#LN0000'),
    recordDate: String(row.record_date ?? getLocalDateKey()),
    productId: row.product_id ? String(row.product_id) : null,
    productName: String(row.product_name ?? ''),
    customerName: String(row.customer_name ?? 'Pelanggan'),
    quantity: Number(row.quantity ?? 1),
    unitPrice: Number(row.unit_price ?? 0),
    unitCost: Number(row.unit_cost ?? 0),
    totalAmount: Number(row.total_amount ?? 0),
    totalCogs: Number(row.total_cogs ?? 0),
    channel: (row.channel as SaleRecord['channel']) ?? 'Brand Store 3D',
    status: (row.status as OrderStatus) ?? 'Selesai',
    notes: String(row.notes ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapDbExpense(row: Record<string, unknown>): ExpenseRecord {
  return {
    id: String(row.id),
    recordDate: String(row.record_date ?? getLocalDateKey()),
    title: String(row.title ?? ''),
    category: (row.category as ExpenseRecord['category']) ?? 'Bahan Baku & Manik',
    amount: Number(row.amount ?? 0),
    paymentMethod: (row.payment_method as ExpenseRecord['paymentMethod']) ?? 'Transfer Bank',
    vendor: String(row.vendor ?? ''),
    notes: String(row.notes ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const clock = useRealtimeClock();

  const [route, setRoute] = useState<AppRoute>('welcome');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('today');
  const [selectedDate, setSelectedDate] = useState<string>(clock.todayKey);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseRuntimeConfig>(() =>
    getRuntimeSupabaseConfig()
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [realtimeSyncStatus, setRealtimeSyncStatus] = useState<
    'connected' | 'preview' | 'syncing' | 'error'
  >(() => (isSupabaseConfigured() ? 'syncing' : 'preview'));
  const [lastSyncAt, setLastSyncAt] = useState<string>(() => formatTimeClock(new Date()));

  // Initialize seed dataset in React memory for instant preview / guest marketplace
  const initialProducts = useMemo(() => createSeedProducts(), []);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [sales, setSales] = useState<SaleRecord[]>(() => createSeedSales(initialProducts));
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => createSeedExpenses());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-welcome',
      title: 'Pencatatan Harian Aktif',
      detail: 'Sistem real-time otomatis membuka buku kas hari ini.',
      time: formatTimeClock(new Date()),
      type: 'system',
      read: false,
    },
  ]);

  const pushNotification = useCallback(
    (title: string, detail: string, type: NotificationItem['type']) => {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          detail,
          time: formatTimeClock(new Date()),
          type,
          read: false,
        },
        ...prev.slice(0, 19),
      ]);
    },
    []
  );

  // Automatic midnight rollover handler
  useEffect(() => {
    if (clock.dayRolloverCount > 0) {
      setSelectedDate(clock.todayKey);
      pushNotification(
        'Pergantian Hari Otomatis',
        `Buku pencatatan harian diperbarui ke tanggal ${clock.todayKey}. Riwayat hari sebelumnya tetap tersimpan.`,
        'system'
      );
    }
  }, [clock.dayRolloverCount, clock.todayKey, pushNotification]);

  const supabaseConnected = Boolean(supabaseConfig.url && supabaseConfig.anonKey);

  const syncFromSupabase = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      setRealtimeSyncStatus('preview');
      return;
    }

    setRealtimeSyncStatus('syncing');
    try {
      const [prodRes, salesRes, expRes] = await Promise.all([
        client.from('products').select('*').order('created_at', { ascending: true }),
        client.from('sales').select('*').order('created_at', { ascending: false }),
        client.from('expenses').select('*').order('created_at', { ascending: false }),
      ]);

      if (prodRes.error) throw prodRes.error;
      if (prodRes.data) {
        setProducts(prodRes.data.map(mapDbProduct));
      }
      if (!salesRes.error && salesRes.data) {
        setSales(salesRes.data.map(mapDbSale));
      }
      if (!expRes.error && expRes.data) {
        setExpenses(expRes.data.map(mapDbExpense));
      }
      setRealtimeSyncStatus('connected');
      setLastSyncAt(formatTimeClock(new Date()));
    } catch {
      setRealtimeSyncStatus('error');
    }
  }, []);

  // Auth listener & Supabase Realtime subscription
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setRealtimeSyncStatus('preview');
      return;
    }

    let mounted = true;
    setAuthLoading(true);
    client.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        const u = data.session.user;
        setUser({
          id: u.id,
          email: u.email ?? '',
          fullName: (u.user_metadata?.full_name as string) || u.email?.split('@')[0] || 'Owner',
          role: u.app_metadata?.role === 'admin' ? 'admin' : 'user',
          isPreviewDemo: false,
        });
      }
      setAuthLoading(false);
    });

    const { data: authSub } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        setUser({
          id: u.id,
          email: u.email ?? '',
          fullName: (u.user_metadata?.full_name as string) || u.email?.split('@')[0] || 'Owner',
          role: data.user.app_metadata?.role === 'admin' ? 'admin' : 'user',
          isPreviewDemo: false,
        });
        syncFromSupabase();
      } else {
        setUser((prev) => (prev?.isPreviewDemo ? prev : null));
      }
    });

    syncFromSupabase();

    const channel = client
      .channel('lunea-realtime-ledger')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => {
        syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, () => {
        syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        syncFromSupabase();
      })
      .subscribe();

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
      client.removeChannel(channel);
    };
  }, [supabaseConfig, syncFromSupabase]);

  const configureSupabase = useCallback(
    async (config: SupabaseRuntimeConfig) => {
      saveRuntimeSupabaseConfig(config);
      setSupabaseConfig(config);
      if (config.url && config.anonKey) {
        pushNotification(
          'Konfigurasi Supabase Disimpan',
          'Menghubungkan pencatatan langsung ke PostgreSQL Supabase.',
          'system'
        );
      } else {
        setRealtimeSyncStatus('preview');
      }
    },
    [pushNotification]
  );

  const signInWithSupabase = useCallback(async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) {
      return { error: 'Supabase belum dikonfigurasi. Gunakan Mode Preview atau isi kredensial Supabase.' };
    }
    setAuthLoading(true);
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    setAuthLoading(false);
    if (error) {
      return { error: error.message };
    }
    if (data.user) {
      setUser({
        id: data.user.id,
        email: data.user.email ?? email,
        fullName:
          (data.user.user_metadata?.full_name as string) || email.split('@')[0] || 'Owner',
        role: data.session.user.app_metadata?.role === 'admin' ? 'admin' : 'user',
        isPreviewDemo: false,
      });
      setRoute(data.user.app_metadata?.role === 'admin' ? 'dashboard' : 'brand');
    }
    return { error: null };
  }, []);

  const signUpWithSupabase = useCallback(
    async (email: string, password: string, fullName: string) => {
      const client = getSupabaseClient();
      if (!client) {
        return { error: 'Supabase belum dikonfigurasi.' };
      }
      setAuthLoading(true);
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      setAuthLoading(false);
      if (error) {
        return { error: error.message };
      }
      if (!data.session) {
        return { error: null, needsVerification: true };
      }
      setUser({
        id: data.session.user.id,
        email,
        fullName: fullName || email.split('@')[0],
        role: 'Owner • Lunea Studio',
        isPreviewDemo: false,
      });
      setRoute('brand');
      return { error: null, needsVerification: false };
    },
    []
  );

  const enterPreviewMode = useCallback((displayName = 'Owner Lunea') => {
    setUser({
      id: 'preview-owner',
      email: 'owner@luneastudio.id',
      fullName: displayName,
      role: 'admin',
      isPreviewDemo: true,
    });
    setRoute('dashboard');
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    if (client && user && !user.isPreviewDemo) {
      await client.auth.signOut();
    }
    setUser(null);
    setRoute('login');
  }, [user]);

  const seedInitialProductsToSupabase = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase belum terhubung.' };
    const seeds = createSeedProducts().map((p) => ({
      user_id: user && !user.isPreviewDemo ? user.id : null,
      sku: p.sku,
      name: p.name,
      description: p.description,
      category: p.category,
      price: p.price,
      cost_cogs: p.costCogs,
      stock: p.stock,
      rating: p.rating,
      reviews_count: p.reviewsCount,
      style_3d: p.style3D,
      metal_finish: p.metalFinish,
      stone_color: p.stoneColor,
      charm_type: p.charmType,
      is_featured: p.isFeatured,
    }));
    const { error } = await client.from('products').insert(seeds);
    if (error) return { error: error.message };
    await syncFromSupabase();
    return { error: null };
  }, [user, syncFromSupabase]);

  const addSale = useCallback(
    async (input: NewSaleInput) => {
      const orderCode = `#LN${Math.floor(10500 + Math.random() * 89000)}`;
      const totalAmount = input.unitPrice * input.quantity;
      const totalCogs = input.unitCost * input.quantity;
      const nowIso = new Date().toISOString();
      const client = getSupabaseClient();

      if (client && user && !user.isPreviewDemo) {
        const { data, error } = await client
          .from('sales')
          .insert({
            user_id: user.id,
            order_code: orderCode,
            record_date: input.recordDate,
            product_id: input.productId,
            product_name: input.productName,
            customer_name: input.customerName,
            quantity: input.quantity,
            unit_price: input.unitPrice,
            unit_cost: input.unitCost,
            total_amount: totalAmount,
            total_cogs: totalCogs,
            channel: input.channel,
            status: input.status,
            notes: input.notes,
          })
          .select()
          .single();

        if (error) return { error: error.message };

        if (input.productId && input.status !== 'Dibatalkan') {
          const target = products.find((p) => p.id === input.productId);
          if (target) {
            await client
              .from('products')
              .update({ stock: Math.max(0, target.stock - input.quantity) })
              .eq('id', input.productId);
          }
        }

        if (data) {
          setSales((prev) => [mapDbSale(data as Record<string, unknown>), ...prev]);
        }
        setLastSyncAt(formatTimeClock(new Date()));
      } else {
        const created: SaleRecord = {
          id: `sale-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          orderCode,
          recordDate: input.recordDate,
          productId: input.productId,
          productName: input.productName,
          customerName: input.customerName,
          quantity: input.quantity,
          unitPrice: input.unitPrice,
          unitCost: input.unitCost,
          totalAmount,
          totalCogs,
          channel: input.channel,
          status: input.status,
          notes: input.notes,
          createdAt: nowIso,
        };
        setSales((prev) => [created, ...prev]);
        if (input.productId && input.status !== 'Dibatalkan') {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === input.productId
                ? { ...p, stock: Math.max(0, p.stock - input.quantity) }
                : p
            )
          );
        }
      }

      pushNotification(
        `Penjualan Baru ${orderCode}`,
        `${input.quantity}x ${input.productName} • ${formatIDR(totalAmount)}`,
        'sale'
      );
      return { error: null };
    },
    [products, pushNotification, user]
  );

  const updateSaleStatus = useCallback(
    async (saleId: string, status: OrderStatus) => {
      const client = getSupabaseClient();
      if (client && user && !user.isPreviewDemo) {
        await client.from('sales').update({ status }).eq('id', saleId);
      }
      setSales((prev) => prev.map((s) => (s.id === saleId ? { ...s, status } : s)));
    },
    [user]
  );

  const deleteSale = useCallback(
    async (saleId: string) => {
      const client = getSupabaseClient();
      if (client && user && !user.isPreviewDemo) {
        await client.from('sales').delete().eq('id', saleId);
      }
      setSales((prev) => prev.filter((s) => s.id !== saleId));
    },
    [user]
  );

  const addExpense = useCallback(
    async (input: NewExpenseInput) => {
      const nowIso = new Date().toISOString();
      const client = getSupabaseClient();

      if (client && user && !user.isPreviewDemo) {
        const { data, error } = await client
          .from('expenses')
          .insert({
            user_id: user.id,
            record_date: input.recordDate,
            title: input.title,
            category: input.category,
            amount: input.amount,
            payment_method: input.paymentMethod,
            vendor: input.vendor,
            notes: input.notes,
          })
          .select()
          .single();

        if (error) return { error: error.message };
        if (data) {
          setExpenses((prev) => [mapDbExpense(data as Record<string, unknown>), ...prev]);
        }
        setLastSyncAt(formatTimeClock(new Date()));
      } else {
        const created: ExpenseRecord = {
          id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          recordDate: input.recordDate,
          title: input.title,
          category: input.category,
          amount: input.amount,
          paymentMethod: input.paymentMethod,
          vendor: input.vendor,
          notes: input.notes,
          createdAt: nowIso,
        };
        setExpenses((prev) => [created, ...prev]);
      }

      pushNotification(
        'Pengeluaran Tercatat',
        `${input.title} • ${formatIDR(input.amount)}`,
        'expense'
      );
      return { error: null };
    },
    [pushNotification, user]
  );

  const deleteExpense = useCallback(
    async (expenseId: string) => {
      const client = getSupabaseClient();
      if (client && user && !user.isPreviewDemo) {
        await client.from('expenses').delete().eq('id', expenseId);
      }
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    },
    [user]
  );

  const addProduct = useCallback(
    async (input: NewProductInput) => {
      const client = getSupabaseClient();
      const nowIso = new Date().toISOString();

      if (client && user && !user.isPreviewDemo) {
        const { data, error } = await client
          .from('products')
          .insert({
            user_id: user.id,
            sku: input.sku,
            name: input.name,
            description: input.description,
            category: input.category,
            price: input.price,
            cost_cogs: input.costCogs,
            stock: input.stock,
            rating: 5.0,
            reviews_count: 1,
            style_3d: input.style3D,
            metal_finish: input.metalFinish,
            stone_color: input.stoneColor,
            charm_type: input.charmType,
            is_featured: input.isFeatured,
          })
          .select()
          .single();

        if (error) return { error: error.message };
        if (data) {
          setProducts((prev) => [...prev, mapDbProduct(data as Record<string, unknown>)]);
        }
      } else {
        const created: Product = {
          id: `prod-${Date.now()}`,
          sku: input.sku,
          name: input.name,
          description: input.description,
          category: input.category,
          price: input.price,
          costCogs: input.costCogs,
          stock: input.stock,
          rating: 5.0,
          reviewsCount: 1,
          style3D: input.style3D,
          metalFinish: input.metalFinish,
          stoneColor: input.stoneColor,
          charmType: input.charmType,
          isFeatured: input.isFeatured,
          createdAt: nowIso,
        };
        setProducts((prev) => [...prev, created]);
      }

      return { error: null };
    },
    [user]
  );

  const updateProduct = useCallback(
    async (productId: string, patch: Partial<Product>) => {
      const client = getSupabaseClient();
      if (client && user && !user.isPreviewDemo) {
        const dbPatch: Record<string, unknown> = {};
        if (patch.name !== undefined) dbPatch.name = patch.name;
        if (patch.price !== undefined) dbPatch.price = patch.price;
        if (patch.costCogs !== undefined) dbPatch.cost_cogs = patch.costCogs;
        if (patch.stock !== undefined) dbPatch.stock = patch.stock;
        if (patch.description !== undefined) dbPatch.description = patch.description;
        if (patch.style3D !== undefined) dbPatch.style_3d = patch.style3D;
        if (patch.metalFinish !== undefined) dbPatch.metal_finish = patch.metalFinish;
        if (patch.stoneColor !== undefined) dbPatch.stone_color = patch.stoneColor;
        if (patch.charmType !== undefined) dbPatch.charm_type = patch.charmType;
        await client.from('products').update(dbPatch).eq('id', productId);
      }
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
    },
    [user]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      const client = getSupabaseClient();
      if (client && user && !user.isPreviewDemo) {
        await client.from('products').delete().eq('id', productId);
      }
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    },
    [user]
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, custom3D?: Bracelet3DConfig) => {
      if (user?.role === 'admin') return;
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
    [user]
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

  const clearCart = useCallback(() => setCart([]), []);

  const checkoutCart = useCallback(
    async (customerName: string, notes: string) => {
      if (user?.role === 'admin') return { error: 'Akun admin hanya dapat melihat marketplace dan tidak dapat membeli produk.' };
      if (cart.length === 0) return { error: 'Keranjang masih kosong.' };
      const mainOrderCode = `#LN${Math.floor(10500 + Math.random() * 89000)}`;
      const today = clock.todayKey;
      const client = getSupabaseClient();

      for (const item of cart) {
        const totalAmount = item.product.price * item.quantity;
        const totalCogs = item.product.costCogs * item.quantity;
        const customLabel = item.custom3D
          ? ` [3D: ${item.custom3D.metal}/${item.custom3D.stone}]`
          : '';

        if (client && supabaseConnected) {
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(item.product.id);
          const { data, error } = await client
            .from('sales')
            .insert({
              user_id: item.product.userId ?? (user && !user.isPreviewDemo ? user.id : null),
              order_code: mainOrderCode,
              record_date: today,
              product_id: isUuid ? item.product.id : null,
              product_name: item.product.name + customLabel,
              customer_name: customerName || 'Pelanggan Marketplace',
              quantity: item.quantity,
              unit_price: item.product.price,
              unit_cost: item.product.costCogs,
              total_amount: totalAmount,
              total_cogs: totalCogs,
              channel: 'Brand Store 3D',
              status: 'Diproses',
              notes,
            })
            .select()
            .single();

          if (!error && data) {
            setSales((prev) => [mapDbSale(data as Record<string, unknown>), ...prev]);
          }
        } else {
          const created: SaleRecord = {
            id: `sale-mp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            orderCode: mainOrderCode,
            recordDate: today,
            productId: item.product.id,
            productName: item.product.name + customLabel,
            customerName: customerName || 'Pelanggan Marketplace',
            quantity: item.quantity,
            unitPrice: item.product.price,
            unitCost: item.product.costCogs,
            totalAmount,
            totalCogs,
            channel: 'Brand Store 3D',
            status: 'Diproses',
            notes,
            createdAt: new Date().toISOString(),
          };
          setSales((prev) => [created, ...prev]);
        }

        setProducts((prev) =>
          prev.map((p) =>
            p.id === item.product.id
              ? { ...p, stock: Math.max(0, p.stock - item.quantity) }
              : p
          )
        );
      }

      const grandTotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
      pushNotification(
        `Pesanan Marketplace ${mainOrderCode}`,
        `${customerName} memesan ${cart.length} item (${formatIDR(grandTotal)})`,
        'sale'
      );
      setCart([]);
      return { error: null, orderCode: mainOrderCode };
    },
    [cart, clock.todayKey, pushNotification, supabaseConnected, user]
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

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value: AppContextValue = {
    route,
    setRoute,
    dashboardTab,
    setDashboardTab,
    clock,
    periodPreset,
    setPeriodPreset,
    selectedDate,
    setSelectedDate,
    searchQuery,
    setSearchQuery,
    user,
    authLoading,
    supabaseConnected,
    supabaseConfig,
    realtimeSyncStatus,
    lastSyncAt,
    configureSupabase,
    signInWithSupabase,
    signUpWithSupabase,
    enterPreviewMode,
    signOut,
    syncFromSupabase,
    seedInitialProductsToSupabase,
    products,
    sales,
    expenses,
    notifications,
    markAllNotificationsRead,
    addSale,
    updateSaleStatus,
    deleteSale,
    addExpense,
    deleteExpense,
    addProduct,
    updateProduct,
    deleteProduct,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    checkoutCart,
    subscribeNewsletter,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppProvider');
  }
  return ctx;
}
