#!/usr/bin/env bash
# Ensaio com cluster descartável, socket privado e dados fictícios. Sem rede.
set -euo pipefail
umask 077
root=$(cd "$(dirname "$0")/../.." && pwd)
cd "$root"
tmp=$(mktemp -d)
export PGHOST="$tmp" PGUSER=postgres PGDATABASE=source GNUPGHOME="$tmp/gnupg"
unset PGSERVICE PGHOSTADDR PGPASSWORD
mkdir "$GNUPGHOME"
trap 'pg_ctl -D "$tmp/db" -m fast -w stop >/dev/null 2>&1 || true; rm -rf -- "$tmp"' EXIT
initdb -U postgres -D "$tmp/db" -A trust >/dev/null
pg_ctl -D "$tmp/db" -o "-k $tmp -c listen_addresses=''" -w start >/dev/null
createdb source
createdb recovered
psql -Xq -v ON_ERROR_STOP=1 -f packages/database/local/supabase-shim.sql
sed '/^create role /d' packages/database/local/supabase-shim.sql | psql -Xq -v ON_ERROR_STOP=1 -d recovered
for db in source recovered; do
  psql -Xq -v ON_ERROR_STOP=1 -d "$db" -c 'create table auth.identities(user_id uuid references auth.users on delete cascade)'
done
for sql in packages/database/migrations/*.sql; do psql -Xq -v ON_ERROR_STOP=1 -f "$sql"; done
psql -Xq -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users(email, raw_user_meta_data)
select email, '{"adult_declared":true,"terms_version":"test"}'
from (values ('stay@example.test'),('leave@example.test')) a(email);
insert into auth.identities select id from auth.users;
insert into public.onboarding select id,'tutorial_seen',now() from auth.users;
SQL
gpg --batch --pinentry-mode loopback --passphrase '' --quick-generate-key test@example.test rsa2048 encr 1d
BACKUP_PUBLIC_KEY=$(gpg --armor --export test@example.test)
export BACKUP_PUBLIC_KEY
bash tools/backup/create.sh "$tmp/old"
psql -Xq -v ON_ERROR_STOP=1 <<'SQL'
select public.begin_account_deletion(id) from auth.users where email='leave@example.test';
delete from auth.users where email='leave@example.test';
SQL
bash tools/backup/create.sh "$tmp/new"
export RESTORE_DATABASE=recovered CONFIRM_EMPTY_RESTORE=YES
DUMP_SHA256=$(sha256sum < "$tmp/old/database.dump.gpg" | cut -d' ' -f1)
LEDGER_SHA256=$(sha256sum < "$tmp/new/deletions.gpg" | cut -d' ' -f1)
export DUMP_SHA256 LEDGER_SHA256
restore() { bash tools/backup/restore.sh "$1" "$tmp/new/deletions.gpg"; }
head -c 50 "$tmp/old/database.dump.gpg" > "$tmp/broken"
if restore "$tmp/broken"; then exit 1; fi
restore "$tmp/old/database.dump.gpg"
if restore "$tmp/old/database.dump.gpg" 2>/dev/null; then exit 1; fi
psql -Xq -d recovered -v ON_ERROR_STOP=1 <<'SQL'
do $$ begin
  if (select count(*) from auth.users) <> 1
    or not exists(select from auth.users where email='stay@example.test')
    or (select count(*) from auth.identities) <> 1
    or (select count(*) from public.onboarding) <> 1
    or (select count(*) from public.deletion_ledger) <> 1
    or not exists(select from public.feature_flag where key='signup_open' and not value)
  then raise exception 'restore_test_failed'; end if;
end $$;
SQL
