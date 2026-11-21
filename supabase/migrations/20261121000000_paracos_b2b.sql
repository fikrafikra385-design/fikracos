-- ─────────────────────────────────────────────────────────────────────────────
-- Paracos B2B — runs on the SAME Supabase project as ParaFikra.
--
-- Paracos does not copy the catalog. It reads ParaFikra's "Product" tables
-- through the `b2b_products` view, which never selects price, compareAtPrice,
-- costPrice, inventory or "ProductLot". The sanitization in SRS FR-07 is
-- therefore enforced by the database itself, not by application code.
--
-- Idempotent: safe to run more than once.
-- Run with: supabase db push   (or paste into the SQL editor)
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Institution enum ---------------------------------------------------------
do $$ begin
  create type public.institution_type_enum as enum (
    'PHARMACIE', 'MEDECIN', 'MEDECIN_DENTISTE', 'PARAPHARMACIE', 'AUTRE'
  );
exception when duplicate_object then null; end $$;

-- 2. Admin check: reuses ParaFikra's staff table ("Profile".role = 'admin') ----
create or replace function public.is_paracos_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public."Profile"
    where id = auth.uid()::text and role = 'admin' and "isActive" = true
  );
$$;

-- 3. Professional profiles ----------------------------------------------------
create table if not exists public.b2b_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  nom text not null,
  prenom text not null,
  telephone text not null,
  institution_type public.institution_type_enum not null,
  institution_other_details text,
  nom_etablissement text,
  wilaya text not null,
  commune text,
  is_active boolean not null default true,
  is_email_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint autre_requires_details check (
    institution_type <> 'AUTRE'
    or nullif(trim(institution_other_details), '') is not null
  )
);
create index if not exists idx_b2b_profiles_institution on public.b2b_profiles(institution_type);
create index if not exists idx_b2b_profiles_created on public.b2b_profiles(created_at);

-- 4. Per-product B2B overrides (visibility + wholesale packaging) -------------
-- ParaFikra has no packaging field; this is the only B2B-specific product data.
create table if not exists public.b2b_product_overrides (
  product_id text primary key references public."Product"(id) on delete cascade,
  is_b2b_visible boolean not null default true,
  packaging text,
  updated_at timestamptz not null default now()
);

-- 5. Sanitized catalog view ---------------------------------------------------
-- No price, no cost, no stock, no lots. Only published ParaFikra products.
create or replace view public.b2b_products
with (security_invoker = false)
as
select
  p.id,
  p.id                                  as parafikra_original_id,
  p.name,
  p.slug,
  p.brand,
  p.description,
  p."longDescription"                   as long_description,
  p.ingredients,
  p.usage,
  p.sku,
  p.barcode,
  p."categoryId"                        as category_id,
  c.name                                as category_name,
  c.slug                                as category_slug,
  p."isNew"                             as is_new,
  p."isBestseller"                      as is_bestseller,
  p."prescriptionRequired"              as prescription_required,
  o.packaging,
  coalesce(o.is_b2b_visible, true)      as is_b2b_visible,
  coalesce(
    (select jsonb_agg(i.url order by i.position)
       from public."ProductImage" i where i."productId" = p.id),
    '[]'::jsonb
  )                                     as images,
  p."createdAt"                         as created_at,
  p."updatedAt"                         as updated_at
from public."Product" p
join public."Category" c on c.id = p."categoryId"
left join public.b2b_product_overrides o on o.product_id = p.id
where p."publicationStatus" = 'published';

create or replace view public.b2b_categories
with (security_invoker = false)
as
select c.id, c.name, c.slug, c.description, c.icon, c."order" as sort_order, c."createdAt" as created_at
from public."Category" c
where exists (
  select 1 from public."Product" p
  where p."categoryId" = c.id and p."publicationStatus" = 'published'
);

-- 6. WhatsApp lead journal ----------------------------------------------------
create table if not exists public.whatsapp_click_leads (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public."Product"(id) on delete cascade,
  product_name text not null,
  product_sku text not null,
  profile_id uuid references public.b2b_profiles(id) on delete set null,
  institution_type public.institution_type_enum,
  meta_event_id text,
  generated_message text not null,
  ip_hash text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists idx_whatsapp_leads_product on public.whatsapp_click_leads(product_id);
create index if not exists idx_whatsapp_leads_date on public.whatsapp_click_leads(created_at);
create index if not exists idx_whatsapp_leads_profile on public.whatsapp_click_leads(profile_id);

-- 7. Sync journal -------------------------------------------------------------
create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  sync_type text not null check (sync_type in ('WEBHOOK_REALTIME', 'MANUAL_FULL')),
  status text not null check (status in ('SUCCESS', 'FAILED', 'PARTIAL')),
  items_processed int not null default 0,
  items_created int not null default 0,
  items_updated int not null default 0,
  items_deactivated int not null default 0,
  error_message text,
  triggered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_sync_logs_date on public.sync_logs(created_at);

-- 8. Settings (single row) ----------------------------------------------------
create table if not exists public.b2b_settings (
  id int primary key default 1,
  whatsapp_phone_number text not null default '213555000000',
  default_message_template text not null default
    'Bonjour, je veux savoir si ce produit {product_name} (Réf: {sku}) est disponible en gros et pour quel prix ?',
  meta_pixel_id text not null default '',
  commercial_phone text,
  commercial_email text,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);
insert into public.b2b_settings (id) values (1) on conflict (id) do nothing;

-- 9. Auth triggers ------------------------------------------------------------
-- A Paracos sign-up passes options.data.app = 'paracos'. ParaFikra staff
-- sign-ups do not, so they never get a B2B profile.
create or replace function public.handle_paracos_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if m->>'app' is distinct from 'paracos' then
    return new;
  end if;
  insert into public.b2b_profiles (
    id, email, nom, prenom, telephone, institution_type,
    institution_other_details, nom_etablissement, wilaya, commune,
    is_email_confirmed
  ) values (
    new.id,
    lower(new.email),
    coalesce(m->>'nom', ''),
    coalesce(m->>'prenom', ''),
    coalesce(m->>'telephone', ''),
    coalesce(nullif(m->>'institution_type', ''), 'PHARMACIE')::public.institution_type_enum,
    nullif(m->>'institution_other_details', ''),
    nullif(m->>'nom_etablissement', ''),
    coalesce(m->>'wilaya', ''),
    nullif(m->>'commune', ''),
    new.email_confirmed_at is not null
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_paracos_signup on auth.users;
create trigger on_paracos_signup
  after insert on auth.users
  for each row execute function public.handle_paracos_signup();

create or replace function public.handle_paracos_email_confirmed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    update public.b2b_profiles
      set is_email_confirmed = true, updated_at = now()
      where id = new.id;
  end if;
  if new.email is distinct from old.email then
    update public.b2b_profiles
      set email = lower(new.email), updated_at = now()
      where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_paracos_user_updated on auth.users;
create trigger on_paracos_user_updated
  after update on auth.users
  for each row execute function public.handle_paracos_email_confirmed();

-- Clients may edit their own contact data, never activation/confirmation flags.
create or replace function public.guard_b2b_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_paracos_admin() then
    new.is_active := old.is_active;
    new.is_email_confirmed := old.is_email_confirmed;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists guard_b2b_profile_update on public.b2b_profiles;
create trigger guard_b2b_profile_update
  before update on public.b2b_profiles
  for each row execute function public.guard_b2b_profile_update();

-- 10. Row Level Security ------------------------------------------------------
alter table public.b2b_profiles enable row level security;
alter table public.b2b_product_overrides enable row level security;
alter table public.whatsapp_click_leads enable row level security;
alter table public.sync_logs enable row level security;
alter table public.b2b_settings enable row level security;

drop policy if exists "b2b_profiles self read" on public.b2b_profiles;
create policy "b2b_profiles self read" on public.b2b_profiles
  for select using (auth.uid() = id or public.is_paracos_admin());

drop policy if exists "b2b_profiles self update" on public.b2b_profiles;
create policy "b2b_profiles self update" on public.b2b_profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "b2b_profiles admin all" on public.b2b_profiles;
create policy "b2b_profiles admin all" on public.b2b_profiles
  for all using (public.is_paracos_admin()) with check (public.is_paracos_admin());

drop policy if exists "overrides public read" on public.b2b_product_overrides;
create policy "overrides public read" on public.b2b_product_overrides
  for select using (true);

drop policy if exists "overrides admin write" on public.b2b_product_overrides;
create policy "overrides admin write" on public.b2b_product_overrides
  for all using (public.is_paracos_admin()) with check (public.is_paracos_admin());

-- Leads are inserted server-side with the secret key only; admins read them.
drop policy if exists "leads admin read" on public.whatsapp_click_leads;
create policy "leads admin read" on public.whatsapp_click_leads
  for select using (public.is_paracos_admin());

drop policy if exists "sync admin read" on public.sync_logs;
create policy "sync admin read" on public.sync_logs
  for select using (public.is_paracos_admin());

drop policy if exists "settings public read" on public.b2b_settings;
create policy "settings public read" on public.b2b_settings
  for select using (true);

drop policy if exists "settings admin write" on public.b2b_settings;
create policy "settings admin write" on public.b2b_settings
  for update using (public.is_paracos_admin()) with check (public.is_paracos_admin());

-- The views expose no pricing, so they are readable by everyone.
grant select on public.b2b_products to anon, authenticated;
grant select on public.b2b_categories to anon, authenticated;
