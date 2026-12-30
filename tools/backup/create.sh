#!/usr/bin/env bash
# PG* aponta para o banco de origem. Só a chave pública chega ao executor.
set -euo pipefail
umask 077
: "${BACKUP_PUBLIC_KEY:?}" "${1:?diretório novo de saída}"
mkdir -- "$1"
export GNUPGHOME
GNUPGHOME=$(mktemp -d)
trap 'rm -rf -- "$GNUPGHOME"' EXIT
printf '%s\n' "$BACKUP_PUBLIC_KEY" > "$GNUPGHOME/recipient.asc"
encrypt() {
  gpg --batch --no-options --trust-model always --recipient-file "$GNUPGHOME/recipient.asc" \
    --encrypt --output "$1"
}
# Um único snapshot para contas, identidades vinculadas, dados e sequências.
# Sessões e credenciais de recuperação de uso único ficam de fora.
pg_dump -Fc --data-only --no-password --no-owner --no-acl --strict-names \
  -t 'public.*' -t auth.users -t auth.identities | encrypt "$1/database.dump.gpg"
# Captura após o dump. Ao recuperar um dia antigo, usar a lista MAIS RECENTE.
psql -XwAt -v ON_ERROR_STOP=1 -c 'select user_id from public.deletion_ledger order by user_id' \
  | encrypt "$1/deletions.gpg"
