#!/usr/bin/env bash
# Somente banco NOVO, isolado, com Auth pronto e sem migrações do Praticy.
set -euo pipefail
umask 077
: "${RESTORE_DATABASE:?}" "${1:?dump criptografado}" "${2:?lista atual criptografada}"
[[ "${CONFIRM_EMPTY_RESTORE:-}" == YES ]] || exit 2
root=$(cd "$(dirname "$0")/../.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export PGDATABASE="$RESTORE_DATABASE"
# Conferir contra os hashes do executor, obtidos fora do bucket.
[[ "$(sha256sum < "$1" | cut -d' ' -f1)" == "${DUMP_SHA256:?}" ]]
[[ "$(sha256sum < "$2" | cut -d' ' -f1)" == "${LEDGER_SHA256:?}" ]]
# Validar a integridade dos dois arquivos antes de executar qualquer SQL.
gpg --output "$tmp/data.dump" --decrypt "$1"
gpg --output "$tmp/ledger" --decrypt "$2"
if grep -Evq '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$' "$tmp/ledger"; then
  echo "Lista de exclusões inválida." >&2
  exit 1
fi
pg_restore --data-only --no-owner --no-acl -n auth -f "$tmp/auth.sql" "$tmp/data.dump"
pg_restore --data-only --no-owner --no-acl -n public -f "$tmp/public.sql" "$tmp/data.dump"
grep -q '^COPY auth.users ' "$tmp/auth.sql"
grep -q '^COPY public.profile ' "$tmp/public.sql"
# Restaurar Auth antes de instalar o gatilho de criação de perfil.
{
  cat <<'SQL'
do $$ begin
  if exists (select from auth.users) or to_regclass('public.profile') is not null
  then raise exception 'restore_target_not_empty'; end if;
end $$;
SQL
  cat "$tmp/auth.sql"
  for migration in "$root"/packages/database/migrations/*.sql; do
    cat "$migration"
    printf '\n'
  done
  echo 'delete from public.feature_flag;'
  cat "$tmp/public.sql"
  cat <<'SQL'
create temporary table latest_deletions (id uuid primary key) on commit drop;
copy latest_deletions (id) from stdin;
SQL
  cat "$tmp/ledger"
  cat <<'SQL'
\.
do $$ declare pending uuid[];
begin
  pending := public.reapply_deletions(array(select id from latest_deletions));
  delete from auth.users where id = any(pending);
  if exists (select from public.profile p join public.deletion_ledger d on p.id=d.user_id)
    or exists (select from auth.users u left join public.profile p on p.id=u.id where p.id is null)
  then raise exception 'restore_inconsistent'; end if;
end $$;
update public.feature_flag set value=false where key='signup_open';
SQL
} > "$tmp/restore.sql"
psql -Xqw -v ON_ERROR_STOP=1 --single-transaction -f "$tmp/restore.sql" >/dev/null
echo "Restauração concluída com cadastro fechado. Confira os dados antes de liberar o acesso."
