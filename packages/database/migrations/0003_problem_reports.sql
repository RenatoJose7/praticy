-- Avisos de problema enviados pelas pessoas, com imagem opcional.
-- Vale a regra T-23. Só a administração lê, e por função: nem a própria pessoa lê direto.

create table public.problem_report (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profile on delete cascade,
  description text not null check (length(description) between 1 and 2000),
  page text not null check (length(page) <= 200),
  device text not null check (length(device) <= 300),
  -- JPEG em base64, já reduzido no aparelho.
  screenshot text check (length(screenshot) <= 700000),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create index problem_report_user on public.problem_report (user_id, created_at desc);
create index problem_report_recent on public.problem_report (created_at desc);
alter table public.problem_report enable row level security;

create function public.require_admin(p_actor uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.user_role r join public.profile p on p.id = r.user_id
    where r.user_id = p_actor and r.role = 'admin' and p.status = 'active'
  ) then raise exception 'forbidden'; end if;
end $$;

-- Um aviso a cada 3 minutos e 20 por dia, por conta. A trava no perfil evita corrida.
create function public.create_problem_report(p_user uuid, p_report jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.profile where id = p_user and status = 'active' for update;
  if not found then raise exception 'account_not_active'; end if;
  if exists (select 1 from public.problem_report
             where user_id = p_user and created_at > now() - interval '3 minutes')
     or (select count(*) from public.problem_report
         where user_id = p_user and created_at > now() - interval '1 day') >= 20
  then raise exception 'report_too_soon'; end if;
  insert into public.problem_report (user_id, description, page, device, screenshot)
  values (p_user, p_report ->> 'description', p_report ->> 'page', p_report ->> 'device',
          p_report ->> 'screenshot');
end $$;

create function public.list_problem_reports(p_actor uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin(p_actor);
  return (select coalesce(jsonb_agg(row_to_json(x)), '[]') from (
    select r.id, p.display_name as "displayName", r.description, r.page, r.device,
           r.screenshot is not null as "hasScreenshot", r.resolved_at is not null as "resolved",
           r.created_at as "createdAt"
    from public.problem_report r join public.profile p on p.id = r.user_id
    order by r.resolved_at is not null, r.created_at desc limit 100) x);
end $$;

create function public.read_problem_screenshot(p_actor uuid, p_id uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin(p_actor);
  return (select screenshot from public.problem_report where id = p_id);
end $$;

create function public.resolve_problem_report(p_actor uuid, p_id uuid, p_resolved boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin(p_actor);
  update public.problem_report set resolved_at = case when p_resolved then now() end where id = p_id;
  if not found then raise exception 'report_not_found'; end if;
end $$;

create or replace function public.export_account(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'schemaVersion', 3,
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
    'problemReports', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at), '[]') from public.problem_report r where r.user_id = p_user)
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
  delete from public.problem_report where created_at < now() - interval '90 days';
$$;

revoke all on function
  public.require_admin(uuid),
  public.create_problem_report(uuid, jsonb),
  public.list_problem_reports(uuid),
  public.read_problem_screenshot(uuid, uuid),
  public.resolve_problem_report(uuid, uuid, boolean)
from public, anon, authenticated, service_role;
grant execute on function
  public.create_problem_report(uuid, jsonb),
  public.list_problem_reports(uuid),
  public.read_problem_screenshot(uuid, uuid),
  public.resolve_problem_report(uuid, uuid, boolean)
to service_role;
