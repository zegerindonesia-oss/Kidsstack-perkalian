-- =====================================================================
-- Optional migration: Meta CAPI attribution for KidStack checkout
-- Jalankan di Supabase SQL Editor jika schema.sql versi lama sudah dipakai.
-- Aman dijalankan ulang (IF NOT EXISTS).
-- Jika tabel ini belum ada, /api/checkout-intent dan CAPI tetap jalan
-- tanpa fbp/fbc (Purchase tetap dikirim dengan email/HP ter-hash).
-- =====================================================================

alter table public.orders add column if not exists fbp text;
alter table public.orders add column if not exists fbc text;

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

alter table public.checkout_intents enable row level security;
-- Tidak ada policy publik: hanya service_role yang menulis/membaca.
