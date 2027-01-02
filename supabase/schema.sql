-- =====================================================================
-- FlowStack Multi-Product Core Schema (KidStack Perkalian & Future Apps)
-- Jalankan 1x di Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =====================================================================

-- 1. Tabel Orders (Semua transaksi dari Mayar / payment gateway lain)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  product_slug text not null default 'kidstack',
  amount integer not null default 0,
  provider text not null default 'mayar',
  provider_transaction_id text unique,
  status text not null default 'paid',
  raw_payload jsonb,
  fbp text,
  fbc text,
  product_price integer,
  offer_key text,
  mayar_product_id text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  landing_url text,
  fbclid text,
  created_at timestamptz not null default now()
);

-- 1b. Checkout intents: capture _fbp/_fbc/UTM when the buyer opens Mayar checkout.
-- Optional for CAPI matching. Webhook degrades gracefully if this table is absent.
create table if not exists public.checkout_intents (
  id uuid primary key default gen_random_uuid(),
  email text,
  fbp text,
  fbc text,
  fbclid text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  landing_url text,
  client_user_agent text,
  client_ip_address text,
  matched_order_id uuid references public.orders(id) on delete set null,
  matched_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_checkout_intents_email on public.checkout_intents (lower(email));
create index if not exists idx_checkout_intents_created_at on public.checkout_intents (created_at desc);

-- 2. Tabel Entitlements (Hak Akses Multi-Produk FlowStack)
-- Satu akun user bisa memiliki banyak product_slug ('kidstack', 'produk-2', dst.)
create table if not exists public.user_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  product_slug text not null,
  status text not null default 'active' check (status in ('active', 'revoked')),
  source_order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, product_slug)
);

create index if not exists idx_user_entitlements_email on public.user_entitlements (lower(email));
create index if not exists idx_user_entitlements_user_id on public.user_entitlements (user_id);

-- 3. Tabel Cloud Sync khusus KidStack (Menyimpan hingga 3 profil anak & Peta 10x10)
create table if not exists public.kidstack_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profiles jsonb not null default '[]'::jsonb,
  active_profile_id text,
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- Row Level Security (RLS)
-- =====================================================================
alter table public.orders enable row level security;
alter table public.checkout_intents enable row level security;
alter table public.user_entitlements enable row level security;
alter table public.kidstack_state enable row level security;

-- Orders & checkout_intents: hanya service_role (server webhook / checkout-intent)
-- yang boleh baca/tulis. Tidak ada policy publik.

-- Entitlements: user yang login boleh melihat hak akses miliknya (cocok via user_id ATAU email)
drop policy if exists "Users can read own entitlements" on public.user_entitlements;
create policy "Users can read own entitlements"
  on public.user_entitlements
  for select
  to authenticated
  using (
    auth.uid() = user_id
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- KidStack State: user hanya boleh baca/tulis progres anak miliknya sendiri
drop policy if exists "Users can read own kidstack state" on public.kidstack_state;
create policy "Users can read own kidstack state"
  on public.kidstack_state
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own kidstack state" on public.kidstack_state;
create policy "Users can insert own kidstack state"
  on public.kidstack_state
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own kidstack state" on public.kidstack_state;
create policy "Users can update own kidstack state"
  on public.kidstack_state
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Per-module entitlements, CAPI log: see supabase/migrations/20270101_module_entitlements.sql
