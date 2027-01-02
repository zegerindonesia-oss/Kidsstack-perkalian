-- KidStack product ladder: per-module entitlements, CAPI delivery log, order attribution.
-- Safe to re-run. Existing paid buyers keep ALL modules.

alter table public.orders add column if not exists product_price integer;
alter table public.orders add column if not exists offer_key text;
alter table public.orders add column if not exists mayar_product_id text;
alter table public.orders add column if not exists utm_source text;
alter table public.orders add column if not exists utm_medium text;
alter table public.orders add column if not exists utm_campaign text;
alter table public.orders add column if not exists utm_content text;
alter table public.orders add column if not exists utm_term text;
alter table public.orders add column if not exists landing_url text;
alter table public.orders add column if not exists fbclid text;

create table if not exists public.user_module_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  module_key text not null check (
    module_key in (
      'perkalian',
      'hitung_bersusun',
      'cambridge',
      'english',
      'merdeka',
      'flashcard',
      'bonus'
    )
  ),
  status text not null default 'active' check (status in ('active', 'revoked')),
  source_order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, module_key)
);

create index if not exists idx_user_module_entitlements_email
  on public.user_module_entitlements (lower(email));
create index if not exists idx_user_module_entitlements_user_id
  on public.user_module_entitlements (user_id);
create index if not exists idx_user_module_entitlements_source_order_id
  on public.user_module_entitlements (source_order_id);

create table if not exists public.capi_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  event_name text not null default 'Purchase',
  event_id text,
  status text not null,
  http_status integer,
  events_received integer,
  fbtrace_id text,
  error_sanitized text,
  created_at timestamptz not null default now()
);

create index if not exists idx_capi_events_order_id on public.capi_events (order_id);
create index if not exists idx_capi_events_created_at on public.capi_events (created_at desc);

alter table public.user_module_entitlements enable row level security;
alter table public.capi_events enable row level security;

drop policy if exists "Users can read own module entitlements" on public.user_module_entitlements;
create policy "Users can read own module entitlements"
  on public.user_module_entitlements
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or lower(email) = lower(coalesce((select auth.jwt()) ->> 'email', ''))
  );

-- capi_events: service_role only. No public policies.

-- Backfill: every currently entitled KidStack account (including the paid buyer)
-- keeps access to ALL modules so nobody loses Cambridge / English / bonuses.
insert into public.user_module_entitlements (email, module_key, status, source_order_id)
select distinct lower(e.email), m.module_key, 'active', e.source_order_id
from public.user_entitlements e
cross join (
  values
    ('perkalian'),
    ('hitung_bersusun'),
    ('cambridge'),
    ('english'),
    ('merdeka'),
    ('flashcard'),
    ('bonus')
) as m(module_key)
where e.status = 'active'
  and e.product_slug = 'kidstack'
on conflict (email, module_key) do update
set status = 'active',
    updated_at = now();

insert into public.user_module_entitlements (email, module_key, status, source_order_id)
select distinct lower(o.email), m.module_key, 'active', o.id
from public.orders o
cross join (
  values
    ('perkalian'),
    ('hitung_bersusun'),
    ('cambridge'),
    ('english'),
    ('merdeka'),
    ('flashcard'),
    ('bonus')
) as m(module_key)
where o.status = 'paid'
on conflict (email, module_key) do update
set status = 'active',
    source_order_id = coalesce(public.user_module_entitlements.source_order_id, excluded.source_order_id),
    updated_at = now();
