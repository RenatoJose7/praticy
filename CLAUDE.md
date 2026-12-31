# Ecossistema de inglês: Academy + Stories

**Situação:** Fase 0 aprovada em 29/12/2026. Fase 1 (fundação) construída e testada localmente; falta a publicação de teste, que depende de contas externas. Fatia vertical autorizada em 29/12/2026 e em construção (situação no roadmap). **Cada fase seguinte exige aprovação explícita do Renato.**

**Comandos:** `pnpm dev` (porta 4200) · `pnpm check` · `pnpm test:e2e` · `pnpm content:build` (após editar `content/`) · `pnpm art stage` (após editar `tools/art/`) · `pnpm ai:check` (gasta centavos; pede a chave no `.env`). Node executa TypeScript direto: importar com `.ts`.

## Regras

- Responder e documentar em português do Brasil. IDs, código e conteúdo de ensino em inglês.
- Não instalar, contratar, publicar, criar conta nem ativar cobrança sem confirmação.
- Decisões `C-xx` só mudam com aprovação. Pendências nunca são presumidas.
- Não inventar fonte, preço ou medida. Registrar data de consulta e separar fato de hipótese.
- Discordar quando houver motivo.

## Git

- Uma tarefa por branch e worktree, sempre com PR contra `main`. Nunca enviar direto para `main`.
- O Renato revisa e faz o merge. Agente nunca faz merge nem liga merge automático.
- Worktree nova não tem `.env`: rodar com `pnpm dev`. O `pnpm test:e2e` usa portas fixas, uma execução por vez.
- PR em português, com o que mudou, por quê, como foi testado e imagem quando a tela mudar.

## Spoilers

O Renato só conhece a **premissa** das campanhas. Nunca mostrar a ele segredo, reviravolta, culpado, solução ou final, nem em commit, log, erro ou nome de arquivo. Dúvida criativa vira alternativa abstrata. Sessões de programação usam só o episódio-teste e **excluem `content/campaigns/*/sealed/` de leituras e buscas**. Não citar a obra adaptada para ele antes do final.

## Arquitetura em cinco linhas

- Monorepo pnpm: `apps/{academy,stories,admin,api}` e `packages/*`.
- React + Vite, Phaser 4, Hono em Cloudflare Workers, Supabase, R2.
- `learning-engine` e `narrative-engine` são TypeScript puro.
- O motor narrativo roda no servidor. O cliente recebe só a cena atual.
- Toda IA passa pelo `ai-gateway`, tem alternativa sem IA, sugere e nunca decide.

## Invariantes

- A1 e B1 são produzidos **em paralelo** (C-03). "B1 primeiro" é só proposta (P-02).
- Evento de aprendizagem tem conteúdo imutável, é idempotente e emitido só pelo servidor. Após 12 meses vira retrato + baldes.
- Reconhecimento não prova domínio. Resposta incerta não reduz domínio.
- IA para todas as contas (C-44): OpenAI paga para corrigir textos, 10 por pessoa e 300 no site por dia, sem recarga automática. Dado de terceiros nunca vai a IA gratuita. Voz fica no aparelho.
- RLS em toda tabela com dado de usuário; escrita só por funções do servidor.
- Filtro de IA é mitigação, não garantia. Texto do aluno não entra em cache compartilhado.
- Conteúdo só é publicado com validação automática, segunda IA independente e aprovação do lote. Não há revisor humano: nenhuma unidade pode ser chamada de "validada".
- Repositório público: nunca enviar chaves, dados de usuário, notas pessoais ou recurso que não possa ser redistribuído. As histórias ficam neste repositório, com o enredo só em `sealed/` (C-38).

## Onde ler

| Tarefa                    | Documento                                   |
| ------------------------- | ------------------------------------------- |
| Qualquer uma              | `docs/README.md` (índice)                   |
| Pendências e decisões     | `docs/decisions/`                           |
| Próximos passos           | `docs/roadmap/implementation-roadmap.md`    |
| Regras de aprendizagem    | `docs/requirements/learning-engine-spec.md` |
| Unidades de A1 e B1       | `docs/requirements/curriculum-a1-b1.md`     |
| Situação e lacunas        | `docs/roadmap/phase-0-review.md`            |
| Conteúdo e campanhas      | `docs/architecture/content-schema.md`       |
| Sessões, skills e agentes | `docs/roadmap/ai-workflow.md`               |

Ler só o necessário à tarefa. Registrar decisão nova no `decision-log.md`.
