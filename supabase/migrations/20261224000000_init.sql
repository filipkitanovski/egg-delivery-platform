-- Egg e-commerce initial schema: profiles, products, orders, order_items,
-- delivery_zones, store_settings, order_status_history + RLS + atomic RPC.

create extension if not exists pgcrypto;

-- ---------- helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create or replace function public.is_admin(uid uuid)
returns boolean language sql security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = uid and p.role = 'admin');
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- prevent privilege escalation: a non-admin cannot change role
create or replace function public.prevent_role_escalation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Block self-escalation from browser/user sessions (auth.uid() set via PostgREST).
  -- auth.uid() is null only for trusted direct connections (SQL Editor / postgres /
  -- service_role), which are also the bootstrap path for the first admin.
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin(auth.uid()) then
    raise exception 'Немате дозвола да ја менувате улогата.' using errcode = '42501';
  end if;
  return new;
end; $$;
drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation before update on public.profiles
  for each row execute function public.prevent_role_escalation();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          coalesce(new.raw_user_meta_data->>'phone', ''))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= 0),
  image_url text,
  category text not null default 'Јајца',
  package_quantity integer not null check (package_quantity > 0),
  egg_size text check (egg_size is null or egg_size in ('S','M','L','XL')),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create index if not exists idx_products_active_featured on public.products (is_active, is_featured);
create index if not exists idx_products_category_size on public.products (category, egg_size);

-- ---------- delivery zones & settings ----------
create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  zone_name text not null,
  city text not null,
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  minimum_order numeric(10,2) not null default 0 check (minimum_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_zones_updated_at on public.delivery_zones;
create trigger trg_zones_updated_at before update on public.delivery_zones
  for each row execute function public.set_updated_at();

create table if not exists public.store_settings (
  id boolean primary key default true check (id),
  store_name text not null default 'ЈајцеДоДома',
  contact_phone text,
  contact_email text,
  business_address text,
  facebook_url text,
  instagram_url text,
  working_hours text,
  minimum_order numeric(10,2) not null default 0 check (minimum_order >= 0),
  free_delivery_threshold numeric(10,2) check (free_delivery_threshold is null or free_delivery_threshold >= 0),
  default_delivery_fee numeric(10,2) not null default 50 check (default_delivery_fee >= 0),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_settings_updated_at on public.store_settings;
create trigger trg_settings_updated_at before update on public.store_settings
  for each row execute function public.set_updated_at();

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_city text not null,
  delivery_address text not null,
  apartment_details text,
  delivery_notes text,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  delivery_fee numeric(10,2) not null check (delivery_fee >= 0),
  total numeric(10,2) not null check (total >= 0),
  currency text not null default 'MKD',
  payment_method text not null default 'cash_on_delivery' check (payment_method = 'cash_on_delivery'),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  order_status text not null default 'new' check (order_status in ('new','confirmed','preparing','out_for_delivery','delivered','cancelled')),
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();
create index if not exists idx_orders_user_created on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status_created on public.orders (order_status, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  unit_price_snapshot numeric(10,2) not null check (unit_price_snapshot >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);
create index if not exists idx_order_items_order on public.order_items (order_id);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  previous_status text,
  new_status text not null,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_status_history_order on public.order_status_history (order_id, created_at);

-- restore stock once when an order is cancelled (any actor)
create or replace function public.restore_stock_on_cancel()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.order_status = 'cancelled' and old.order_status is distinct from 'cancelled' then
    update public.products p
       set stock_quantity = p.stock_quantity + oi.quantity
      from public.order_items oi
     where oi.order_id = new.id and oi.product_id = p.id;
  end if;
  return new;
end; $$;
drop trigger if exists trg_restore_stock_on_cancel on public.orders;
create trigger trg_restore_stock_on_cancel after update of order_status on public.orders
  for each row execute function public.restore_stock_on_cancel();

-- ---------- atomic order creation (called only from server via service_role) ----------
drop function if exists public.create_order(uuid,text,text,text,text,text,text,jsonb,text);
create function public.create_order(
  p_user_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_city text,
  p_delivery_address text,
  p_apartment_details text,
  p_delivery_notes text,
  p_items jsonb,
  p_idempotency_key text default null
) returns table (out_order_id uuid, out_order_number text, out_total numeric)
language plpgsql security definer set search_path = '' as $$
declare
  v_subtotal numeric(10,2) := 0;
  v_fee numeric(10,2);
  v_min_order numeric(10,2) := 0;
  v_threshold numeric(10,2);
  v_zone record;
  v_order_number text;
  v_order_id uuid;
  v_item record;
  v_product record;
begin
  if p_idempotency_key is not null then
    select o.id, o.order_number, o.total into v_order_id, v_order_number, out_total
      from public.orders o where o.idempotency_key = p_idempotency_key;
    if found then return query select v_order_id, v_order_number, total; return; end if;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Корпата е празна.' using errcode = '22023';
  end if;

  -- validate + lock in product_id order (deadlock-safe), compute subtotal server-side
  for v_item in
    select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
    order by product_id
  loop
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 999 then
      raise exception 'Невалидна количина.' using errcode = '22023';
    end if;
    select * into v_product from public.products where id = v_item.product_id for update;
    if not found or not v_product.is_active then
      raise exception 'Производот не е достапен.' using errcode = 'P0001';
    end if;
    if v_product.stock_quantity < v_item.quantity then
      raise exception 'Нема доволно залиха за: %', v_product.name using errcode = 'P0002';
    end if;
    v_subtotal := v_subtotal + v_product.price * v_item.quantity;
  end loop;

  select default_delivery_fee, coalesce(minimum_order,0), free_delivery_threshold
    into v_fee, v_min_order, v_threshold from public.store_settings where id = true;
  if not found then v_fee := 50; end if;

  select * into v_zone from public.delivery_zones
   where is_active = true and lower(trim(city)) = lower(trim(p_customer_city)) limit 1;
  if found then
    v_fee := v_zone.delivery_fee;
    v_min_order := v_zone.minimum_order;
  end if;

  if v_subtotal < v_min_order then
    raise exception 'Минимална нарачка е % ден.', v_min_order using errcode = '22023';
  end if;
  if v_threshold is not null and v_subtotal >= v_threshold then v_fee := 0; end if;

  loop
    v_order_number := 'MK-' || to_char(now(),'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
    exit when not exists (select 1 from public.orders where order_number = v_order_number);
  end loop;

  insert into public.orders (order_number, user_id, customer_name, customer_phone, customer_city,
    delivery_address, apartment_details, delivery_notes, subtotal, delivery_fee, total,
    currency, payment_method, payment_status, order_status, idempotency_key)
  values (v_order_number, p_user_id, p_customer_name, p_customer_phone, p_customer_city,
    p_delivery_address, p_apartment_details, p_delivery_notes, v_subtotal, v_fee,
    v_subtotal + v_fee, 'MKD', 'cash_on_delivery', 'unpaid', 'new', p_idempotency_key)
  returning id into v_order_id;

  for v_item in
    select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer) order by product_id
  loop
    select * into v_product from public.products where id = v_item.product_id;
    update public.products set stock_quantity = stock_quantity - v_item.quantity where id = v_item.product_id;
    insert into public.order_items (order_id, product_id, product_name_snapshot, unit_price_snapshot, quantity, line_total)
    values (v_order_id, v_item.product_id, v_product.name, v_product.price, v_item.quantity,
            v_product.price * v_item.quantity);
  end loop;

  insert into public.order_status_history (order_id, previous_status, new_status, changed_by)
  values (v_order_id, null, 'new', p_user_id);

  return query select v_order_id, v_order_number, v_subtotal + v_fee;
end; $$;
revoke all on function public.create_order(uuid,text,text,text,text,text,text,jsonb,text) from public;
grant execute on function public.create_order(uuid,text,text,text,text,text,text,jsonb,text) to service_role;

-- ---------- grants (Postgres privileges under RLS) ----------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles, public.products, public.orders, public.order_items,
  public.delivery_zones, public.store_settings, public.order_status_history to anon, authenticated;
-- NOTE: anon has SELECT privilege but no permissive policy on orders/profiles/order_items,
-- so RLS returns zero rows instead of leaking data.
grant select, insert, update, delete on public.profiles, public.products, public.orders,
  public.order_items, public.delivery_zones, public.store_settings, public.order_status_history
  to authenticated;
grant select, insert, update, delete on public.profiles, public.products, public.orders,
  public.order_items, public.delivery_zones, public.store_settings, public.order_status_history
  to service_role;
grant execute on function public.is_admin(uuid) to anon, authenticated, service_role;

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.store_settings enable row level security;
alter table public.order_status_history enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated
  using (auth.uid() = id or public.is_admin(auth.uid()));
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert to authenticated
  with check (auth.uid() = id and role = 'customer');
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists products_select_active on public.products;
create policy products_select_active on public.products for select to anon, authenticated
  using (is_active = true or public.is_admin(auth.uid()));
drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists zones_select_active on public.delivery_zones;
create policy zones_select_active on public.delivery_zones for select to anon, authenticated
  using (is_active = true or public.is_admin(auth.uid()));
drop policy if exists zones_admin_all on public.delivery_zones;
create policy zones_admin_all on public.delivery_zones for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists settings_select on public.store_settings;
create policy settings_select on public.store_settings for select to anon, authenticated using (true);
drop policy if exists settings_admin_all on public.store_settings;
create policy settings_admin_all on public.store_settings for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders for select to authenticated
  using (auth.uid() = user_id or public.is_admin(auth.uid()));
drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all on public.orders for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
-- no direct INSERT policy for anon/authenticated: orders are created only via
-- the validated server endpoint (service_role -> create_order RPC).

drop policy if exists order_items_select_own on public.order_items;
create policy order_items_select_own on public.order_items for select to authenticated
  using (public.is_admin(auth.uid()) or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
drop policy if exists order_items_admin_all on public.order_items;
create policy order_items_admin_all on public.order_items for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists history_select_own on public.order_status_history;
create policy history_select_own on public.order_status_history for select to authenticated
  using (public.is_admin(auth.uid()) or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
drop policy if exists history_admin_all on public.order_status_history;
create policy history_admin_all on public.order_status_history for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- storage: public product images bucket
insert into storage.buckets (id, name, public) values ('products','products', true)
  on conflict (id) do nothing;
drop policy if exists products_storage_read on storage.objects;
create policy products_storage_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'products');
drop policy if exists products_storage_write_admin on storage.objects;
create policy products_storage_write_admin on storage.objects for all to authenticated
  using (bucket_id = 'products' and public.is_admin(auth.uid()))
  with check (bucket_id = 'products' and public.is_admin(auth.uid()));

-- ---------- contact messages (from contact form; written only via server) ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.contact_messages to service_role;
grant select on public.contact_messages to authenticated;
alter table public.contact_messages enable row level security;
drop policy if exists contact_admin_all on public.contact_messages;
create policy contact_admin_all on public.contact_messages for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
