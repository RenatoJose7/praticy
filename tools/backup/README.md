# Backup do Praticy

O workflow usa o PostgreSQL, GnuPG, Python e AWS CLI do executor Ubuntu. Às 06h23 UTC (03h23 em São Paulo), ensaia a recuperação em um banco descartável antes de exportar a produção. A execução agendada pode atrasar. Com `BACKUP_ENABLED` ausente, somente o ensaio roda. Um ensaio verde por si só não confirma a existência do backup.

## Ativação

1. Escolha um bucket R2 exclusivo, privado, sem domínio público nem acesso r2.dev. Gere uma chave S3 com leitura e escrita de objetos limitada a esse bucket. A rotação precisa poder excluir objetos. As credenciais do Pages não servem aqui.
2. Em uma máquina confiável, gere uma chave exclusiva com `gpg --full-generate-key`, com capacidade de criptografia e senha forte. Guarde uma cópia da chave privada fora do computador, em armazenamento protegido separado do bucket. Teste a recuperação da chave e acompanhe a validade. A perda dela impede a restauração. Nunca a envie ao GitHub. Exporte **apenas a pública** com `gpg --armor --export IMPRESSAO_DIGITAL | gh secret set BACKUP_PUBLIC_KEY`.
3. Em Settings → Secrets and variables → Actions, crie os segredos `BACKUP_PGHOST`, `BACKUP_PGUSER` e `BACKUP_PGPASSWORD` da conexão Session pooler do Supabase (porta 5432, banco postgres, senha sem escape de URL). Use credencial exclusiva com leitura de public, sequências, auth.users e auth.identities, inclusive linhas protegidas por RLS. Confira que a versão de pg_dump é compatível com a origem.
4. Configure também `BACKUP_R2_ACCOUNT_ID`, `BACKUP_R2_BUCKET`, `BACKUP_R2_ACCESS_KEY_ID` e `BACKUP_R2_SECRET_ACCESS_KEY`. Controle quem pode alterar workflows e acessar segredos. O executor processa dados privados antes de criptografá-los. Nunca habilite trace nem publique dumps como artefatos.
5. Após o merge e a configuração, defina a variável de Actions `BACKUP_ENABLED=true` e execute **Backup do Praticy** manualmente na main. Confira o job backup, os dois objetos em `praticy/v1/AAAA-MM-DD/` e guarde os hashes SHA-256 do log em registro confiável fora do bucket, por pelo menos 90 dias. Nova execução no mesmo dia substitui o par. A cada envio, uma nova leitura compara os bytes antes da rotação. O script só remove pares completos do prefixo. Cópias diárias, semanais e mensais podem coincidir. Investigue pares incompletos e falhas. Desative a variável se precisar interromper os envios.

## Recuperação em ambiente isolado

O dump inclui os dados de public, auth.users e auth.identities. Não inclui sessões, MFA, configurações OAuth, arquivos do Storage ou segredos da infraestrutura. O esquema da aplicação vem das migrações do commit usado no backup. Use um destino compatível com a mesma versão do Auth. Nunca restaure por cima da produção.

1. Isole o destino, sem tráfego, envio de e-mails ou integrações. Prepare Supabase Auth vazio e sem migrações do Praticy. Use um computador confiável e volume temporário criptografado (`TMPDIR`). O script materializa SQL e dados pessoais temporariamente. Restrinja o acesso e remova resíduos se a máquina desligar durante a execução.
2. Baixe o `database.dump.gpg` da data escolhida e o `deletions.gpg` **mais recente**. Use os hashes das respectivas execuções. Um dump pode executar SQL, então nunca use arquivos de origem desconhecida. Importe a chave privada apenas na máquina de recuperação.
3. Defina PGHOST, PGPORT, PGUSER, PGSSLMODE e a senha do **destino** por meio seguro. Defina `DUMP_SHA256` e `LEDGER_SHA256` com os dois hashes verificados. No checkout correspondente à cópia, execute:

```sh
RESTORE_DATABASE=postgres CONFIRM_EMPTY_RESTORE=YES bash tools/backup/restore.sh database.dump.gpg deletions.gpg
```

4. A restauração importa Auth antes dos gatilhos, aplica as migrações, importa os dados e reaplica as exclusões em uma transação. O cadastro permanece fechado. Se falhar, descarte o destino de teste e investigue. Não ignore erros do PostgreSQL.
5. **Antes de liberar acesso**, reconcilie pedidos de exclusão posteriores à lista e bloqueios posteriores à cópia com a origem ou registro independente. Se não puder confirmar as exclusões, mantenha o ambiente isolado. Confira dados, permissões, entrada por e-mail e Google e progresso. Reconfigure segredos e serviços externos separadamente. Só então decida sobre a troca de ambiente.
6. Repita o teste com cópia real em destino protegido antes de aceitar usuários externos e trimestralmente. A perda de dados possível inclui o intervalo desde o último envio bem-sucedido. O ensaio automático usa dados fictícios e uma simulação do esquema Auth.

Referências consultadas em 30/12/2026 — [Supabase](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), [pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html), [pg_restore](https://www.postgresql.org/docs/current/app-pgrestore.html) e [R2 com AWS CLI](https://developers.cloudflare.com/r2/examples/aws/aws-cli/).
