-- Seed: editable example catalog (admin must review prices/stock before launch).
-- Prices aligned with market research in docs/market-research.md (checked 2026-12-24).

insert into public.store_settings
  (id, store_name, contact_phone, contact_email, business_address, working_hours,
   minimum_order, free_delivery_threshold, default_delivery_fee)
values
  (true, 'ЈајцеДоДома', null, null, null, 'Пон–Саб 08:00–20:00',
   200, 600, 50)
on conflict (id) do nothing;

insert into public.delivery_zones (zone_name, city, delivery_fee, minimum_order, is_active) values
  ('Скопје', 'Скопје', 50, 200, true),
  ('Тетово', 'Тетово', 80, 200, true),
  ('Битола', 'Битола', 80, 200, true)
on conflict do nothing;

insert into public.products
  (name, slug, description, price, compare_at_price, image_url, category, package_quantity, egg_size, stock_quantity, is_active, is_featured)
values
  ('Јајца L', 'jajca-l-10', 'Свежи јајца големина L во пакување од 10 парчиња.', 129, 149,
   'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?auto=format&fit=crop&w=900&q=80',
   'Класични јајца', 10, 'L', 200, true, true),
  ('Јајца XL', 'jajca-xl-10', 'Свежи јајца големина XL во пакување од 10 парчиња.', 149, null,
   'https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=900&q=80',
   'Класични јајца', 10, 'XL', 150, true, true),
  ('Јајца M', 'jajca-m-15', 'Свежи јајца големина M во пакување од 15 парчиња.', 179, null,
   'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=900&q=80',
   'Класични јајца', 15, 'M', 120, true, false),
  ('Јајца L — економично пакување', 'jajca-l-30', 'Економично пакување од 30 јајца големина L.', 349, 389,
   'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=80',
   'Класични јајца', 30, 'L', 80, true, true),
  ('Домашни јајца', 'domashni-jajca-10', 'Домашни јајца во пакување од 10 парчиња (количината е ограничена).', 189, null,
   'https://images.unsplash.com/photo-1602407294553-6ac9170b3ed0?auto=format&fit=crop&w=900&q=80',
   'Домашни јајца', 10, 'L', 40, true, false),
  ('Јајца од слободно одгледувани кокошки', 'slobodni-jajca-15', 'Јајца во пакување од 15 парчиња. (Име на производ — приспособете според реалниот асортиман.)', 219, null,
   'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=80',
   'Домашни јајца', 15, 'L', 60, true, false)
on conflict (slug) do nothing;
