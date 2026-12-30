-- Eventos de aprendizagem, respostas e partidas (fatia vertical).
-- Vale a regra T-23: leitura própria por RLS, escrita só por função do servidor.

create table public.learning_event (
  id uuid primary key,
  user_id uuid not null references public.profile on delete cascade,
  idempotency_key text not null check (length(idempotency_key) between 8 and 128),
  type text not null,
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  -- Envelope completo e imutável (docs/architecture/learning-events.md).
  body jsonb not null check (pg_column_size(body) < 4096),
  unique (user_id, idempotency_key)
);
create index learning_event_user on public.learning_event (user_id, occurred_at desc);

create table public.attempt (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profile on delete cascade,
  idempotency_key text not null check (length(idempotency_key) between 8 and 128),
  exercise_id text not null,
  content_version text not null,
  response jsonb not null check (pg_column_size(response) < 8192),
  result jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);
create index attempt_exercise on public.attempt (exercise_id, content_version);

-- Guarda segredos da história: nem a própria pessoa lê direto.
create table public.playthrough (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profile on delete cascade,
  campaign_id text not null,
  version text not null,
  status text not null default 'playing' check (status in ('playing', 'finished', 'abandoned')),
  revision int not null default 0,
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index playthrough_open on public.playthrough (user_id, campaign_id) where status = 'playing';
create index playthrough_user on public.playthrough (user_id, updated_at desc);

create table public.narrative_action (
  playthrough_id uuid not null references public.playthrough on delete cascade,
  seq int not null,
  idempotency_key text not null check (length(idempotency_key) between 8 and 128),
  payload jsonb not null check (pg_column_size(payload) < 4096),
  created_at timestamptz not null default now(),
  primary key (playthrough_id, seq),
  unique (playthrough_id, idempotency_key)
);

alter table public.learning_event enable row level security;
alter table public.attempt enable row level security;
alter table public.playthrough enable row level security;
alter table public.narrative_action enable row level security;
create policy own_events on public.learning_event for select to authenticated using (user_id = (select auth.uid()));
create policy own_attempts on public.attempt for select to authenticated using (user_id = (select auth.uid()));
grant select on public.learning_event, public.attempt to authenticated;

-- Funções ---------------------------------------------------------------

create function public.record_events(p_user uuid, p_events jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profile where id = p_user and status = 'active') then
    raise exception 'account_not_active';
  end if;
  insert into public.learning_event (id, user_id, idempotency_key, type, occurred_at, body)
  select (e ->> 'id')::uuid, p_user, e ->> 'idempotencyKey', e ->> 'type', (e ->> 'occurredAt')::timestamptz, e
  from jsonb_array_elements(p_events) e
  on conflict (user_id, idempotency_key) do nothing;
end $$;

-- Devolve o resultado guardado: repetir o envio não corrige nem conta de novo.
create function public.record_attempt(p_user uuid, p_key text, p_attempt jsonb, p_events jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare saved jsonb;
begin
  insert into public.attempt (user_id, idempotency_key, exercise_id, content_version, response, result)
  values (p_user, p_key, p_attempt ->> 'exerciseId', p_attempt ->> 'contentVersion', p_attempt -> 'response', p_attempt -> 'result')
  on conflict (user_id, idempotency_key) do nothing
  returning result into saved;
  if saved is null then
    select result into saved from public.attempt where user_id = p_user and idempotency_key = p_key;
    return saved;
  end if;
  perform public.record_events(p_user, p_events);
  return saved;
end $$;

create function public.list_playthroughs(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('campaignId', campaign_id, 'status', status)), '[]')
  from public.playthrough where user_id = p_user and status <> 'abandoned';
$$;

-- `replayed`: a chave já foi usada nesta partida.
create function public.read_playthrough(p_user uuid, p_id uuid, p_key text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'campaignId', p.campaign_id, 'version', p.version,
    'status', p.status, 'revision', p.revision, 'state', p.state,
    'replayed', exists (select 1 from public.narrative_action a where a.playthrough_id = p.id and a.idempotency_key = p_key))
  from public.playthrough p where p.id = p_id and p.user_id = p_user;
$$;

-- Retoma a partida aberta ou começa outra.
create function public.open_playthrough(p_user uuid, p_campaign text, p_version text, p_state jsonb, p_restart boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare found_id uuid;
begin
  if not exists (select 1 from public.profile where id = p_user and status = 'active') then
    raise exception 'account_not_active';
  end if;
  if p_restart then
    update public.playthrough set status = 'abandoned', updated_at = now()
    where user_id = p_user and campaign_id = p_campaign and status = 'playing';
  end if;
  insert into public.playthrough (user_id, campaign_id, version, state)
  values (p_user, p_campaign, p_version, p_state)
  on conflict (user_id, campaign_id) where status = 'playing' do nothing
  returning id into found_id;
  if found_id is null then
    select id into found_id from public.playthrough
    where user_id = p_user and campaign_id = p_campaign and status = 'playing';
  end if;
  return found_id;
end $$;

-- AC-07: vence a primeira ação confirmada; a outra recebe conflito.
create function public.commit_action(p_user uuid, p_id uuid, p_revision int, p_key text, p_payload jsonb, p_state jsonb, p_finished boolean, p_events jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare current_revision int;
begin
  select revision into current_revision from public.playthrough
  where id = p_id and user_id = p_user and status = 'playing' for update;
  if not found then raise exception 'playthrough_not_found'; end if;
  if exists (select 1 from public.narrative_action where playthrough_id = p_id and idempotency_key = p_key) then
    return current_revision;
  end if;
  if current_revision <> p_revision then raise exception 'revision_conflict'; end if;
  insert into public.narrative_action (playthrough_id, seq, idempotency_key, payload)
  values (p_id, p_revision + 1, p_key, p_payload);
  update public.playthrough set state = p_state, revision = p_revision + 1, updated_at = now(),
    status = case when p_finished then 'finished' else 'playing' end
  where id = p_id;
  perform public.record_events(p_user, p_events);
  return p_revision + 1;
end $$;

-- As partidas saem sem o estado interno, que contaria a história.
create or replace function public.export_account(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'schemaVersion', 2,
    'profile', (select to_jsonb(p) from public.profile p where p.id = p_user),
    'preferences', (select to_jsonb(x) from public.preferences x where x.user_id = p_user),
    'roles', (select coalesce(jsonb_agg(r.role), '[]') from public.user_role r where r.user_id = p_user),
    'consents', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.consent c where c.user_id = p_user),
    'aiUsage', (select coalesce(jsonb_agg(to_jsonb(u)), '[]') from public.ai_usage u where u.user_id = p_user),
    'learningEvents', (select coalesce(jsonb_agg(e.body order by e.occurred_at), '[]') from public.learning_event e where e.user_id = p_user),
    'attempts', (select coalesce(jsonb_agg(to_jsonb(a) order by a.id), '[]') from public.attempt a where a.user_id = p_user),
    'playthroughs', (select coalesce(jsonb_agg(jsonb_build_object(
        'campaignId', p.campaign_id, 'status', p.status, 'startedAt', p.created_at, 'updatedAt', p.updated_at,
        'written', (select coalesce(jsonb_agg(n.payload ->> 'text' order by n.seq), '[]')
                    from public.narrative_action n where n.playthrough_id = p.id and n.payload ? 'text'))), '[]')
      from public.playthrough p where p.user_id = p_user)
  );
$$;

create or replace function public.apply_retention() returns void
language sql security definer set search_path = '' as $$
  delete from public.rate_limit where window_start < now() - interval '1 day';
  delete from public.audit_log where created_at < now() - interval '24 months';
  delete from public.ai_usage where created_at < now() - interval '90 days';
  update public.narrative_action a set payload = a.payload - 'text'
  from public.playthrough p
  where p.id = a.playthrough_id and p.updated_at < now() - interval '90 days' and a.payload ? 'text';
$$;

revoke all on function
  public.record_events(uuid, jsonb),
  public.record_attempt(uuid, text, jsonb, jsonb),
  public.list_playthroughs(uuid),
  public.read_playthrough(uuid, uuid, text),
  public.open_playthrough(uuid, text, text, jsonb, boolean),
  public.commit_action(uuid, uuid, int, text, jsonb, jsonb, boolean, jsonb)
from public, anon, authenticated, service_role;
grant execute on function
  public.record_events(uuid, jsonb),
  public.record_attempt(uuid, text, jsonb, jsonb),
  public.list_playthroughs(uuid),
  public.read_playthrough(uuid, uuid, text),
  public.open_playthrough(uuid, text, text, jsonb, boolean),
  public.commit_action(uuid, uuid, int, text, jsonb, jsonb, boolean, jsonb)
to service_role;
