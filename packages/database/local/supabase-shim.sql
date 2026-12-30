-- Só para desenvolvimento e testes. Imita o que o Supabase já traz pronto:
-- papéis, auth.users, auth.uid() e, de propósito, os privilégios padrão
-- permissivos de public. Assim o teste falha se a migration não os revogar.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

create schema auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  encrypted_password text,
  email_confirmed_at timestamptz,
  raw_user_meta_data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
$$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;

-- Sessões e links do provedor de login local. No Supabase real isto é do GoTrue.
create table auth.local_session (
  access_hash text primary key,
  refresh_hash text unique not null,
  user_id uuid not null references auth.users on delete cascade,
  access_expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table auth.local_token (
  token_hash text primary key,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('signup', 'recovery')),
  expires_at timestamptz not null
);

grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
