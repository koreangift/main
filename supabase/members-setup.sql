-- Existing data is preserved. Run in Supabase SQL Editor.
begin;
create table if not exists public.members (id uuid primary key default gen_random_uuid());
alter table public.members
  add column if not exists full_name varchar(100),
  add column if not exists address varchar(500),
  add column if not exists phone varchar(40),
  add column if not exists email varchar(254),
  add column if not exists account_type varchar(20) default 'customer',
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();
-- Duplicate emails must be resolved before creating this index.
create unique index if not exists kg_members_email_lower_unique on public.members(lower(email));
alter table public.members enable row level security;
revoke all on public.members from public, anon, authenticated;
grant select, insert, update, delete on public.members to service_role;
commit;
