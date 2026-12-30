-- Busca pontual. Não expõe uma lista de e-mails nem permite alterar administradores.
create function public.find_managed_account(p_actor uuid, p_email text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin(p_actor);
  return (
    select jsonb_build_object('id', p.id, 'displayName', p.display_name, 'blocked', p.status = 'blocked')
    from public.profile p join auth.users u on u.id = p.id
    where lower(u.email) = lower(p_email) and p.status in ('active', 'blocked')
      and not exists (select 1 from public.user_role where user_id = p.id and role = 'admin')
  );
end $$;

create function public.set_account_blocked(p_actor uuid, p_user uuid, p_blocked boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  previous text;
  desired text := case when p_blocked then 'blocked' else 'active' end;
begin
  perform public.require_admin(p_actor);
  select status into previous from public.profile
    where id = p_user and status in ('active', 'blocked')
      and not exists (select 1 from public.user_role where user_id = p_user and role = 'admin')
    for update;
  if not found or p_blocked is null then return false; end if;
  if previous <> desired then
    update public.profile set status = desired where id = p_user;
    insert into public.audit_log (actor_id, action, target, metadata)
      values (p_actor, case when p_blocked then 'account_blocked' else 'account_unblocked' end,
              p_user::text, jsonb_build_object('from', previous, 'to', desired));
  end if;
  return true;
end $$;

revoke all on function public.find_managed_account(uuid, text),
  public.set_account_blocked(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.find_managed_account(uuid, text),
  public.set_account_blocked(uuid, uuid, boolean) to service_role;
