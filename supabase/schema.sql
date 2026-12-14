-- ============================================================================
-- Lunea Bracelet Studio — Supabase PostgreSQL + Realtime + RLS Schema
-- Mengikuti Supabase Postgres Best Practices (TO role, SELECT auth.uid(), indexes)
-- Jalankan script ini pada SQL Editor di Dashboard Supabase atau via Supabase MCP.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tabel Produk Gelang (Terhubung ke Marketplace 3D & Pencatatan HPP)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null default auth.uid(),
  sku text not null,
  name text not null,
  description text not null default '',
  category text not null default 'Beaded Gemstone',
  price numeric(12, 0) not null check (price >= 0),
  cost_cogs numeric(12, 0) not null default 0 check (cost_cogs >= 0),
  stock integer not null default 0 check (stock >= 0),
  rating numeric(2, 1) not null default 4.9,
  reviews_count integer not null default 12,
  style_3d text not null default 'beaded',
  metal_finish text not null default 'gold',
  stone_color text not null default 'rose-quartz',
  charm_type text not null default 'pearl-drop',
  is_featured boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_user_id on public.products(user_id);

-- 2. Tabel Pencatatan Penjualan Harian (Sales Ledger)
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null default auth.uid(),
  order_code text not null,
  record_date date not null default current_date,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  customer_name text not null default 'Pelanggan',
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(12, 0) not null check (unit_price >= 0),
  unit_cost numeric(12, 0) not null default 0 check (unit_cost >= 0),
  total_amount numeric(14, 0) not null check (total_amount >= 0),
  total_cogs numeric(14, 0) not null default 0 check (total_cogs >= 0),
  channel text not null default 'Brand Store 3D',
  status text not null default 'Selesai',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_sales_user_id on public.sales(user_id);
create index if not exists idx_sales_record_date on public.sales(record_date desc);
create index if not exists idx_sales_created_at on public.sales(created_at desc);

-- 3. Tabel Pencatatan Pengeluaran Harian (Expenses Ledger)
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null default auth.uid(),
  record_date date not null default current_date,
  title text not null,
  category text not null default 'Bahan Baku & Manik',
  amount numeric(14, 0) not null check (amount >= 0),
  payment_method text not null default 'Transfer Bank',
  vendor text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_expenses_user_id on public.expenses(user_id);
create index if not exists idx_expenses_record_date on public.expenses(record_date desc);

-- 4. Tabel Subscriber Newsletter Brand Profile
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Data API Grants & Row Level Security (RLS)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.sales to authenticated;
grant insert on public.sales to anon;
grant select, insert, update, delete on public.expenses to authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;

alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.expenses enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- PRODUCTS: Publik dapat melihat katalog Marketplace, pemilik mengelola produknya sendiri
drop policy if exists "Public can view products" on public.products;
create policy "Public can view products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners insert products" on public.products;
create policy "Owners insert products"
  on public.products for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners update products" on public.products;
create policy "Owners update products"
  on public.products for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners delete products" on public.products;
create policy "Owners delete products"
  on public.products for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- SALES: Pemilik mengelola penjualan miliknya + order dari Storefront Brand Store 3D
drop policy if exists "Owners select sales" on public.sales;
create policy "Owners select sales"
  on public.sales for select
  to authenticated
  using ((select auth.uid()) = user_id or (user_id is null and channel = 'Brand Store 3D'));

drop policy if exists "Owners insert sales" on public.sales;
create policy "Owners insert sales"
  on public.sales for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners update sales" on public.sales;
create policy "Owners update sales"
  on public.sales for update
  to authenticated
  using ((select auth.uid()) = user_id or (user_id is null and channel = 'Brand Store 3D'))
  with check ((select auth.uid()) = user_id or (user_id is null and channel = 'Brand Store 3D'));

drop policy if exists "Owners delete sales" on public.sales;
create policy "Owners delete sales"
  on public.sales for delete
  to authenticated
  using ((select auth.uid()) = user_id or (user_id is null and channel = 'Brand Store 3D'));

drop policy if exists "Storefront checkout insert sales" on public.sales;
create policy "Storefront checkout insert sales"
  on public.sales for insert
  to anon
  with check (
    channel = 'Brand Store 3D'
    and (
      user_id is null
      or user_id = (select p.user_id from public.products p where p.id = product_id)
    )
  );

-- EXPENSES: Pemilik hanya mengakses pengeluaran miliknya sendiri
drop policy if exists "Owners select expenses" on public.expenses;
create policy "Owners select expenses"
  on public.expenses for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Owners insert expenses" on public.expenses;
create policy "Owners insert expenses"
  on public.expenses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners update expenses" on public.expenses;
create policy "Owners update expenses"
  on public.expenses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners delete expenses" on public.expenses;
create policy "Owners delete expenses"
  on public.expenses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- NEWSLETTER: Siapapun dapat mendaftar newsletter (hanya INSERT, tanpa expose email orang lain)
drop policy if exists "Anyone can subscribe newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe newsletter"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (length(trim(email)) > 3);

-- ============================================================================
-- Aktifkan Supabase Realtime agar Dashboard & Marketplace sinkron langsung
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'sales'
  ) then
    alter publication supabase_realtime add table public.sales;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'expenses'
  ) then
    alter publication supabase_realtime add table public.expenses;
  end if;
end $$;
