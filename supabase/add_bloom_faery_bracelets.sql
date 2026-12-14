-- Add the three Bloom Faery bracelet designs to an existing Supabase catalog.
-- Safe to run more than once: each SKU is inserted only when it is not present.
insert into public.products (
  user_id, sku, name, description, category, price, cost_cogs, stock,
  rating, reviews_count, style_3d, metal_finish, stone_color, charm_type, is_featured
)
select
  null, 'BF-FT-001', 'Fairy Tide',
  'Gelang dusty pink dengan detail renda lembut, pita kecil, dan aksen mutiara.',
  'Fairy Collection', 89000, 32000, 12, 5.0, 0,
  'fairy-tide', 'rose-gold', 'freshwater-pearl', 'pearl-drop', true
where not exists (select 1 from public.products where sku = 'BF-FT-001');

insert into public.products (
  user_id, sku, name, description, category, price, cost_cogs, stock,
  rating, reviews_count, style_3d, metal_finish, stone_color, charm_type, is_featured
)
select
  null, 'BF-DT-002', 'Dottie',
  'Gelang kain putih lembut dengan motif polkadot hitam yang playful.',
  'Fairy Collection', 69000, 25000, 12, 5.0, 0,
  'dottie', 'silver', 'obsidian', 'none', true
where not exists (select 1 from public.products where sku = 'BF-DT-002');

insert into public.products (
  user_id, sku, name, description, category, price, cost_cogs, stock,
  rating, reviews_count, style_3d, metal_finish, stone_color, charm_type, is_featured
)
select
  null, 'BF-RB-003', 'Rose Blossom',
  'Gelang pink dengan hiasan bunga mungil dan detail mutiara bernuansa romantis.',
  'Fairy Collection', 99000, 36000, 12, 5.0, 0,
  'rose-blossom', 'rose-gold', 'freshwater-pearl', 'pearl-drop', true
where not exists (select 1 from public.products where sku = 'BF-RB-003');
