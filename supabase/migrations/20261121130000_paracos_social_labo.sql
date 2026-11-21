-- Laboratories can open a professional account.
alter type public.institution_type_enum add value if not exists 'LABORATOIRE';

-- Paracos' own social links (floating buttons appear only when set).
alter table public.b2b_settings add column if not exists instagram_url text;
alter table public.b2b_settings add column if not exists facebook_url text;
