export type AppRoute = 'welcome' | 'login' | 'dashboard' | 'brand';

export type DashboardTab =
  | 'overview'
  | 'sales'
  | 'expenses'
  | 'profit-loss'
  | 'products';

export type BraceletStyle3D = 'beaded' | 'twisted-bangle' | 'charm-chain' | 'braided-silk' | 'fairy-tide' | 'dottie' | 'rose-blossom';
export type MetalFinish = 'gold' | 'rose-gold' | 'silver' | 'obsidian-metal';
export type StoneColor =
  | 'rose-quartz'
  | 'freshwater-pearl'
  | 'obsidian'
  | 'emerald-jade'
  | 'amethyst'
  | 'champagne';
export type CharmType = 'none' | 'pearl-drop' | 'heart' | 'star' | 'solitaire';

export interface Bracelet3DConfig {
  style: BraceletStyle3D;
  metal: MetalFinish;
  stone: StoneColor;
  charm: CharmType;
}

export interface Product {
  id: string;
  userId?: string | null;
  sku: string;
  name: string;
  description: string;
  category: string;
  price: number;
  costCogs: number;
  stock: number;
  rating: number;
  reviewsCount: number;
  style3D: BraceletStyle3D;
  metalFinish: MetalFinish;
  stoneColor: StoneColor;
  charmType: CharmType;
  isFeatured: boolean;
  createdAt: string;
}

export type SalesChannel =
  | 'Brand Store 3D'
  | 'Instagram Shop'
  | 'TikTok Shop'
  | 'Shopee'
  | 'WhatsApp Direct'
  | 'Pop-up Studio';

export type OrderStatus = 'Selesai' | 'Diproses' | 'Dikirim' | 'Dibatalkan';

export interface SaleRecord {
  id: string;
  orderCode: string;
  recordDate: string; // YYYY-MM-DD (local real-time date)
  productId: string | null;
  productName: string;
  customerName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  totalAmount: number;
  totalCogs: number;
  channel: SalesChannel;
  status: OrderStatus;
  notes: string;
  createdAt: string; // ISO timestamp
}

export type ExpenseCategory =
  | 'Bahan Baku & Manik'
  | 'Kemasan & Kotak'
  | 'Iklan & Endorse'
  | 'Ongkir & Logistik'
  | 'Operasional Studio'
  | 'Lainnya';

export type PaymentMethod = 'Transfer Bank' | 'QRIS' | 'Tunai' | 'E-Wallet';

export interface ExpenseRecord {
  id: string;
  recordDate: string; // YYYY-MM-DD
  title: string;
  category: ExpenseCategory;
  amount: number;
  paymentMethod: PaymentMethod;
  vendor: string;
  notes: string;
  createdAt: string;
}

export type PeriodPreset = 'today' | 'yesterday' | '7d' | '30d' | 'custom-date' | 'all';

export interface DailyLedgerSummary {
  date: string;
  salesCount: number;
  unitsSold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  marginPercent: number;
}

export interface ProfitLossReport {
  grossRevenue: number;
  totalCogs: number;
  grossProfit: number;
  operatingExpenses: number;
  netProfit: number;
  grossMarginPercent: number;
  netMarginPercent: number;
  totalOrders: number;
  cancelledOrders: number;
  totalUnitsSold: number;
  avgOrderValue: number;
  expensesByCategory: { category: ExpenseCategory; amount: number; percent: number }[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  custom3D?: Bracelet3DConfig;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'sale' | 'expense' | 'stock' | 'system';
  read: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'user';
  isPreviewDemo: boolean;
}

export interface SupabaseRuntimeConfig {
  url: string;
  anonKey: string;
}
