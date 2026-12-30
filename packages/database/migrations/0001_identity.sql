-- Identidade, operação e isolamento (docs/architecture/database-model.md).
-- Regra T-23: a pessoa lê o próprio dado por RLS; toda escrita passa por função
-- chamada só pelo servidor.

-- Fecha os privilégios padrão do Supabase para o que for criado daqui em diante.
alter default privileges in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges in schema public revoke all on functions from public, anon, authenticated, service_role;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke all on sequences from anon, authenticated, service_role;

create table public.profile (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (length(display_name) between 1 and 60),
  status text not null default 'active' check (status in ('active', 'blocked', 'deleting')),
  age_assurance text not null default 'none' check (age_assurance in ('none', 'self_declared', 'verified')),
  -- T-18: 'free_tier' só com ciência de que o provedor pode usar os textos.
  ai_access text not null default 'none' check (ai_access in ('none', 'free_tier', 'paid')),
  created_at timestamptz not null default now()
);

create table public.preferences (
  user_id uuid primary key references public.profile on delete cascade,
  daily_minutes int not null default 30 check (daily_minutes between 5 and 180),
  correction_mode text not null default 'balanced' check (correction_mode in ('immersive', 'balanced', 'intensive')),
  support_language text not null default 'pt' check (support_language in ('pt', 'en')),
  audio_enabled boolean not null default true,
  timezone text not null default 'America/Sao_Paulo' check (length(timezone) <= 64),
  updated_at timestamptz not null default now()
);

create table public.user_role (
  user_id uuid not null references public.profile on delete cascade,
  role text not null check (role in ('learner', 'editor', 'admin')),
  primary key (user_id, role)
);

create table public.consent (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profile on delete cascade,
  purpose text not null,
  text_version text not null,
  accepted_at timestamptz not null default now()
);
create index consent_user on public.consent (user_id);

create table public.feature_flag (
  key text primary key,
  value boolean not null,
  updated_at timestamptz not null default now()
);
insert into public.feature_flag (key, value) values ('signup_open', true), ('ai_enabled', true);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  target text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Sem chave estrangeira de propósito: sobrevive à conta para reaplicar após um backup.
create table public.deletion_ledger (
  user_id uuid primary key,
  requested_at timestamptz not null default now()
);

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profile on delete cascade,
  feature text not null,
  model text not null,
  prompt_version text not null,
  outcome text not null,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  latency_ms int not null default 0,
  created_at timestamptz not null default now()
);
create index ai_usage_feature on public.ai_usage (feature, created_at);
create index ai_usage_user on public.ai_usage (user_id, created_at);

-- A chave chega já com hash: nem IP nem e-mail ficam legíveis aqui.
create table public.rate_limit (
  key text primary key,
  window_start timestamptz not null,
  hits int not null
);

alter table public.profile enable row level security;
alter table public.preferences enable row level security;
alter table public.user_role enable row level security;
alter table public.consent enable row level security;
alter table public.feature_flag enable row level security;
alter table public.audit_log enable row level security;
alter table public.deletion_ledger enable row level security;
alter table public.ai_usage enable row level security;
alter table public.rate_limit enable row level security;

create policy own_profile on public.profile for select to authenticated using (id = (select auth.uid()));
create policy own_preferences on public.preferences for select to authenticated using (user_id = (select auth.uid()));
create policy own_roles on public.user_role for select to authenticated using (user_id = (select auth.uid()));
create policy own_consent on public.consent for select to authenticated using (user_id = (select auth.uid()));
create policy own_ai_usage on public.ai_usage for select to authenticated using (user_id = (select auth.uid()));

grant usage on schema public to authenticated, service_role;
grant select on public.profile, public.preferences, public.user_role, public.consent, public.ai_usage to authenticated;
grant select on public.feature_flag to service_role;

-- Funções ---------------------------------------------------------------

-- Vale também para quem chamar o Supabase Auth direto, sem passar pela API.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce((select value from public.feature_flag where key = 'signup_open'), false) then
    raise exception 'signup_closed';
  end if;
  if (new.raw_user_meta_data ->> 'adult_declared') is distinct from 'true'
     or (new.raw_user_meta_data ->> 'terms_version') is null then
    raise exception 'adult_declaration_required';
  end if;
  insert into public.profile (id, display_name, age_assurance)
  values (new.id,
          left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Aluno'), 60),
          'self_declared');
  insert into public.preferences (user_id) values (new.id);
  insert into public.user_role (user_id, role) values (new.id, 'learner');
  insert into public.consent (user_id, purpose, text_version)
  values (new.id, 'terms_and_adult_declaration', new.raw_user_meta_data ->> 'terms_version');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.update_preferences(p_user uuid, p_patch jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.preferences set
    daily_minutes = coalesce((p_patch ->> 'dailyMinutes')::int, daily_minutes),
    correction_mode = coalesce(p_patch ->> 'correctionMode', correction_mode),
    support_language = coalesce(p_patch ->> 'supportLanguage', support_language),
    audio_enabled = coalesce((p_patch ->> 'audioEnabled')::boolean, audio_enabled),
    timezone = coalesce(p_patch ->> 'timezone', timezone),
    updated_at = now()
  where user_id = p_user
    and exists (select 1 from public.profile where id = p_user and status = 'active');
  if not found then raise exception 'account_not_active'; end if;
end $$;

create function public.set_flag(p_actor uuid, p_key text, p_value boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare old_value boolean;
begin
  if not exists (
    select 1 from public.user_role r join public.profile p on p.id = r.user_id
    where r.user_id = p_actor and r.role = 'admin' and p.status = 'active'
  ) then raise exception 'forbidden'; end if;
  select value into old_value from public.feature_flag where key = p_key for update;
  if not found then raise exception 'unknown_flag'; end if;
  update public.feature_flag set value = p_value, updated_at = now() where key = p_key;
  insert into public.audit_log (actor_id, action, target, metadata)
  values (p_actor, 'flag.set', p_key, jsonb_build_object('from', old_value, 'to', p_value));
end $$;

-- Bloqueia na hora e registra na lista de exclusões. O apagamento vem em seguida.
create function public.begin_account_deletion(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profile set status = 'deleting' where id = p_user;
  if not found then raise exception 'account_not_found'; end if;
  insert into public.deletion_ledger (user_id) values (p_user) on conflict do nothing;
end $$;

-- Contas cujo apagamento falhou no meio. Também é o que se roda ao restaurar um
-- backup, com a lista guardada fora dele.
create function public.reapply_deletions(p_ledger uuid[] default '{}') returns uuid[]
language plpgsql security definer set search_path = '' as $$
declare pending uuid[];
begin
  insert into public.deletion_ledger (user_id) select unnest(p_ledger) on conflict do nothing;
  update public.profile set status = 'deleting'
  where id in (select user_id from public.deletion_ledger) and status <> 'deleting';
  select coalesce(array_agg(id), '{}') into pending from public.profile where status = 'deleting';
  return pending;
end $$;

create function public.record_ai_usage(p_user uuid, p_usage jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.ai_usage (user_id, feature, model, prompt_version, outcome, input_tokens, output_tokens, latency_ms)
  values (p_user, p_usage ->> 'feature', p_usage ->> 'model', p_usage ->> 'promptVersion', p_usage ->> 'outcome',
          coalesce((p_usage ->> 'inputTokens')::int, 0), coalesce((p_usage ->> 'outputTokens')::int, 0),
          coalesce((p_usage ->> 'latencyMs')::int, 0));
$$;

-- true = pode seguir. Uma única operação, sem corrida entre pedidos simultâneos.
create function public.take_rate_limit(p_key text, p_limit int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare current_hits int;
begin
  insert into public.rate_limit as r (key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into current_hits;
  return current_hits <= p_limit;
end $$;

create function public.export_account(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'schemaVersion', 1,
    'profile', (select to_jsonb(p) from public.profile p where p.id = p_user),
    'preferences', (select to_jsonb(x) from public.preferences x where x.user_id = p_user),
    'roles', (select coalesce(jsonb_agg(r.role), '[]') from public.user_role r where r.user_id = p_user),
    'consents', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.consent c where c.user_id = p_user),
    'aiUsage', (select coalesce(jsonb_agg(to_jsonb(u)), '[]') from public.ai_usage u where u.user_id = p_user)
  );
$$;

-- Prazos de docs/architecture/database-model.md, seção 8.
create function public.apply_retention() returns void
language sql security definer set search_path = '' as $$
  delete from public.rate_limit where window_start < now() - interval '1 day';
  delete from public.audit_log where created_at < now() - interval '24 months';
  delete from public.ai_usage where created_at < now() - interval '90 days';
$$;

revoke all on all functions in schema public from public, anon, authenticated, service_role;
grant execute on function
  public.update_preferences(uuid, jsonb),
  public.set_flag(uuid, text, boolean),
  public.begin_account_deletion(uuid),
  public.reapply_deletions(uuid[]),
  public.record_ai_usage(uuid, jsonb),
  public.take_rate_limit(text, int, int),
  public.export_account(uuid),
  public.apply_retention()
to service_role;
