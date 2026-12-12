-- Bloom Faery: role-based access migration
-- Run once in Supabase SQL Editor after deploying the frontend.
-- Default role is "user" when app_metadata.role is absent. Only trusted
-- Supabase administrators should assign role="admin" in raw_app_meta_data.

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Products remain publicly readable for the storefront. Only admins may manage them.
drop policy if exists "Owners insert products" on public.products;
drop policy if exists "Owners update products" on public.products;
drop policy if exists "Owners delete products" on public.products;

create policy "Admins insert products"
  on public.products for insert to authenticated
  with check (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins update products"
  on public.products for update to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id)
  with check (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins delete products"
  on public.products for delete to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);

-- Sales ledger is private to admins. Non-admin customers may only submit
-- storefront orders; they cannot read, edit, or delete the ledger.
drop policy if exists "Owners select sales" on public.sales;
drop policy if exists "Owners insert sales" on public.sales;
drop policy if exists "Owners update sales" on public.sales;
drop policy if exists "Owners delete sales" on public.sales;
drop policy if exists "Storefront checkout insert sales" on public.sales;

create policy "Admins select sales"
  on public.sales for select to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins insert sales"
  on public.sales for insert to authenticated
  with check (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins update sales"
  on public.sales for update to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id)
  with check (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins delete sales"
  on public.sales for delete to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);

create policy "Public storefront checkout"
  on public.sales for insert to anon, authenticated
  with check (
    not public.is_admin()
    and channel = 'Brand Store 3D'
    and (
      user_id is null
      or user_id = (select p.user_id from public.products p where p.id = product_id)
    )
  );

-- Expenses are dashboard-only.
drop policy if exists "Owners select expenses" on public.expenses;
drop policy if exists "Owners insert expenses" on public.expenses;
drop policy if exists "Owners update expenses" on public.expenses;
drop policy if exists "Owners delete expenses" on public.expenses;

create policy "Admins select expenses"
  on public.expenses for select to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins insert expenses"
  on public.expenses for insert to authenticated
  with check (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins update expenses"
  on public.expenses for update to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id)
  with check (public.is_admin() and (select auth.uid()) = user_id);
create policy "Admins delete expenses"
  on public.expenses for delete to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);

-- Promote a trusted account manually (replace the email):
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'admin@example.com';
--
-- Existing users remain "user" unless explicitly promoted above.
