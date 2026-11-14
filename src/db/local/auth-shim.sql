-- LOCAL DEVELOPMENT ONLY. Recreates the tiny part of Supabase's `auth` schema that
-- NOTIA's migrations depend on, so the exact same migrations (including RLS
-- policies and the new-user trigger) run on the embedded Postgres (PGlite).
-- Never applied to Supabase.
create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;

-- Mirror Supabase's default grants so RLS (not missing privileges) decides access.
grant usage on schema public to anon, authenticated;
grant usage on schema auth to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
