# Estratégia de implantação

**Responsabilidade:** ambientes, entrega, backup e recuperação. O Cloudflare Pages está conectado ao GitHub. Contas externas exigem aprovação.

## 1. Ambientes

| Ambiente | Dados | IA |
|---|---|---|
| Local | PGlite em `.data/` (T-33), fictícios | Simulada por padrão |
| Prévia | Sem banco ou envio de e-mail | Desligada |
| Produção | Supabase de teste durante o pré-lançamento | Desligada |

Os dois projetos ativos do plano grátis cobrem prévia e produção.

## 2. Entrega

```mermaid
flowchart LR
  PR[Pull request] --> CI[Tipos, lint, testes, validação de conteúdo] --> PV[Prévia] --> E2E[Playwright] --> OK[Sua aprovação] --> PR2[Produção] --> SM[Verificação rápida]
```

- Migração compatível antes do código; remoção em entrega posterior.
- Reversão: republicar a versão anterior do Worker. Conteúdo reverte separadamente.
- Funções novas atrás de chave de configuração.

### Endereço

O projeto `praticy` do Pages publica `main` em https://praticy.mirevadesign.com.br depois de cada merge. DNS CNAME `praticy` → `praticy.pages.dev`. Cookies restritos ao próprio host. O envio de código pelo Resend depende do PR #1.

Cada branch do repositório tem uma prévia. O Pages comenta o link no PR. As prévias permitem conferir telas públicas, com cadastro fechado e sem chaves. A CI roda em paralelo. Aguarde os testes antes do merge.

- Build na raiz com Node 22, `SKIP_DEPENDENCY_INSTALL=true`, `corepack pnpm install --frozen-lockfile && corepack pnpm build:pages`. Saída em `dist`, com as três aplicações e a API em `_worker.js`.
- Só em produção, configurar `APP_ORIGIN` e `MAIL_FROM`, além dos segredos `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RATE_LIMIT_SECRET` e `RESEND_API_KEY`.
- Conferir `/api/v1/config`, `/academy/criar-conta`, `/academy/confirmar` e o recebimento do código antes de liberar o cadastro a terceiros. Separar o banco definitivo antes do lançamento.
- O Pages só atende HTTP. A manutenção diária roda pelo GitHub Actions (`maintenance.yml`, 06:53 UTC). Para ativar: criar os GitHub Secrets `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`, definir a variável `MAINTENANCE_ENABLED` como `true` e executar uma vez à mão. Em repositório público, o GitHub desliga agendamentos após 60 dias sem atividade.

### Repositório público

Nunca enviar chaves, dados de usuário ou exportações. Gabaritos e segredos narrativos **ficam visíveis a quem procurar no GitHub**; o servidor só impede que o próprio jogo os revele.

## 3. Segredos

Ficam em Workers Secrets e GitHub Secrets, nunca no repositório nem no pacote do navegador. Varredura automática na CI. Rotação a cada 6 meses ou em suspeita.

## 4. Backup

[Configuração, limites e ensaio de restauração](../../tools/backup/README.md). O envio depende da ativação explícita no GitHub Actions.

O plano grátis do Supabase **não tem backup automático**.

- Diário: `pg_dump` por tarefa agendada → criptografado → R2 (outro provedor).
- A cópia é criptografada ainda no executor; nunca vira anexo nem registro da tarefa, que são públicos neste repositório. Antes da primeira conta de terceiros, reavaliar rodar em máquina própria.
- Retenção: 7 diários, 4 semanais, 3 mensais. Dados de conta excluída saem em até ~90 dias; informar na política. Toda restauração reaplica a lista de exclusões antes de reabrir.
- **Teste de restauração** antes do primeiro usuário real e a cada trimestre.
- A pausa por inatividade (1 semana) não deve ocorrer com uso diário. Se ocorrer: aviso e religamento manual.

## 5. Monitoramento

| Sinal | Alerta |
|---|---|
| API indisponível por 5 min | E-mail |
| Erros > 2% | E-mail |
| Consumo de IA em 50%, 80%, 100% | E-mail; corte em 100% |
| Banco em 70% do limite | E-mail |
| Backup ausente há 26 h | E-mail |

## 6. Contingência

| Queda | Efeito | Ação |
|---|---|---|
| IA | Funções alternativas | Automático |
| Supabase | Aplicações indisponíveis; respostas da Academy já carregada esperam no aparelho; a história pausa | Aguardar ou restaurar |
| R2 | Sem áudio e imagens novas | Texto segue funcionando |
| Cloudflare | Tudo indisponível | Aguardar; migração para Node documentada |

## 7. PWA

Benefício concreto: ícone na tela inicial e cache de áudio. Sem promessa de uso offline, pois o motor narrativo é do servidor. Entra na Fase 8, se os testes mostrarem ganho.
