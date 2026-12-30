-- Teste de nível e passos do primeiro acesso.
-- Vale a regra T-23: só o servidor lê e escreve, por função.

create table public.placement (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profile on delete cascade,
  idempotency_key text not null check (length(idempotency_key) between 8 and 128),
  content_version text not null,
  answers jsonb not null check (pg_column_size(answers) < 8192),
  result jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);
create index placement_user on public.placement (user_id, id desc);

-- O que a pessoa já dispensou ou viu, para não oferecer de novo.
create table public.onboarding (
  user_id uuid not null references public.profile on delete cascade,
  step text not null check (step in ('placement_skipped', 'tutorial_seen')),
  created_at timestamptz not null default now(),
  primary key (user_id, step)
);
alter table public.placement enable row level security;
alter table public.onboarding enable row level security;

-- Refazer guarda outro resultado; vale o mais novo. Repetir o envio devolve o já guardado.
create function public.record_placement(p_user uuid, p_key text, p_placement jsonb, p_events jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare saved jsonb;
begin
  insert into public.placement (user_id, idempotency_key, content_version, answers, result)
  values (p_user, p_key, p_placement ->> 'contentVersion', p_placement -> 'answers', p_placement -> 'result')
  on conflict (user_id, idempotency_key) do nothing
  returning result into saved;
  if saved is null then
    select result into saved from public.placement where user_id = p_user and idempotency_key = p_key;
    return saved;
  end if;
  perform public.record_events(p_user, p_events);
  return saved;
end $$;

create function public.mark_onboarding(p_user uuid, p_step text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profile where id = p_user and status = 'active') then
    raise exception 'account_not_active';
  end if;
  insert into public.onboarding (user_id, step) values (p_user, p_step) on conflict do nothing;
end $$;

create function public.read_onboarding(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'placement', (select result from public.placement where user_id = p_user order by id desc limit 1),
    'steps', (select coalesce(jsonb_agg(step), '[]') from public.onboarding where user_id = p_user));
$$;

create or replace function public.export_account(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'schemaVersion', 4,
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
      from public.playthrough p where p.user_id = p_user),
    'problemReports', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at), '[]') from public.problem_report r where r.user_id = p_user),
    'placements', (select coalesce(jsonb_agg(to_jsonb(l) order by l.id), '[]') from public.placement l where l.user_id = p_user),
    'onboarding', (select coalesce(jsonb_agg(to_jsonb(o)), '[]') from public.onboarding o where o.user_id = p_user)
  );
$$;

revoke all on function
  public.record_placement(uuid, text, jsonb, jsonb),
  public.mark_onboarding(uuid, text),
  public.read_onboarding(uuid)
from public, anon, authenticated, service_role;
grant execute on function
  public.record_placement(uuid, text, jsonb, jsonb),
  public.mark_onboarding(uuid, text),
  public.read_onboarding(uuid)
to service_role;
