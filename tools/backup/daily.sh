#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${PGHOST:?}" "${PGUSER:?}" "${PGPASSWORD:?}" "${R2_ACCOUNT_ID:?}" "${R2_BUCKET:?}"
[[ "$R2_ACCOUNT_ID" =~ ^[a-f0-9]{32}$ && "$R2_BUCKET" =~ ^[a-z0-9-]+$ ]]
root=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
day=$(date -u +%F)
prefix="praticy/v1/$day"
export AWS_DEFAULT_REGION=auto AWS_EC2_METADATA_DISABLED=true
r2() {
  aws --endpoint-url "https://$R2_ACCOUNT_ID.r2.cloudflarestorage.com" s3api "$@" --bucket "$R2_BUCKET"
}
# A conexão é passada pelo ambiente. Nenhuma linha de dados vai para o log público.
PGDATABASE=postgres PGPORT=5432 PGSSLMODE=require bash "$root/create.sh" "$tmp/out" 2>/dev/null || {
  echo "Falha na leitura ou criptografia do banco." >&2
  exit 1
}
unset PGPASSWORD PGUSER PGHOST
for file in deletions.gpg database.dump.gpg; do
  r2 put-object --key "$prefix/$file" --body "$tmp/out/$file" >/dev/null
  r2 get-object --key "$prefix/$file" "$tmp/check" >/dev/null
  cmp -s "$tmp/out/$file" "$tmp/check"
  (cd "$tmp/out" && sha256sum "$file")
done
r2 list-objects-v2 --prefix praticy/v1/ --query 'Contents[].Key' --output json \
  | python3 "$root/retention.py" "$day" > "$tmp/expired"
while read -r key; do
  r2 delete-object --key "$key" >/dev/null
done < "$tmp/expired"
echo "Backup criptografado e conferido."
