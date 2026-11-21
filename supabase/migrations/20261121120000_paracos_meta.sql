-- Paracos Meta Ads connection (same approach as ParaFikra's "MetaConnection",
-- kept separate so Paracos can run its own pixel / ad account).
-- No RLS policy is created: only the server (secret key) can read the token.

create table if not exists public.b2b_meta_connection (
  id int primary key default 1,
  access_token text not null,
  ad_account_id text not null,
  pixel_id text not null,
  account_name text,
  is_active boolean not null default false,
  last_check timestamptz,
  last_error text,
  updated_at timestamptz not null default now(),
  constraint single_meta_connection check (id = 1)
);
alter table public.b2b_meta_connection enable row level security;

-- Delivery status of the Conversions API event mirrored for each WhatsApp lead.
alter table public.whatsapp_click_leads add column if not exists capi_status text;
