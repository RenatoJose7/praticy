# Modelo de dados

**Responsabilidade:** modelo conceitual e lógico. **Existe:** identidade e operação ([0001](../../packages/database/migrations/0001_identity.sql)); eventos, respostas e partidas ([0002](../../packages/database/migrations/0002_learning_and_stories.sql)); avisos de erro ([0003](../../packages/database/migrations/0003_problem_reports.sql)); teste de nível e passos do primeiro acesso ([0004](../../packages/database/migrations/0004_placement.sql)); bloqueio de contas ([0005](../../packages/database/migrations/0005_account_access.sql)); IA para todas as contas ([0006](../../packages/database/migrations/0006_ai_for_everyone.sql)). Na 0002, o retrato da partida fica em `playthrough.state`, sem tabela `save_snapshot`, e o texto escrito no jogo fica em `narrative_action.payload`. O restante entra com a fase que o usa.

## 1. Princípios

- **Conteúdo não mora no banco.** Currículo e campanhas são arquivos versionados; o banco guarda identificadores e versão. Evita CMS e economiza espaço.
- Eventos têm conteúdo imutável; estados são projeções recalculáveis **dentro da janela de 12 meses** ([regras e limites](learning-events.md)).
- Toda tabela de usuário tem `user_id` e RLS.
- Chaves: UUIDv7 para dados, identificadores de texto para conteúdo.

## 2. Identidade e aprendizagem

```mermaid
erDiagram
  PROFILE ||--|| PREFERENCES : tem
  PROFILE ||--o{ LEARNING_EVENT : gera
  PROFILE ||--o{ OBJECTIVE_STATE : possui
  PROFILE ||--o{ SKILL_ESTIMATE : possui
  PROFILE ||--o{ DIFFICULTY : apresenta
  PROFILE ||--o{ VOCAB_ITEM : coleciona
  VOCAB_ITEM ||--o{ REVIEW_CARD : agenda
  REVIEW_CARD ||--o{ REVIEW_LOG : registra
  PROFILE ||--o{ STUDY_SESSION : realiza
  STUDY_SESSION ||--o{ ATTEMPT : contem
  PROFILE ||--o{ ASSESSMENT : faz
  ASSESSMENT ||--o{ ATTEMPT : contem
  ATTEMPT ||--o{ LEARNING_EVENT : origina
  PROFILE ||--o{ TUTOR_THREAD : abre
  TUTOR_THREAD ||--o{ TUTOR_MESSAGE : contem
```

| Tabela | Campos principais |
|---|---|
| `profile` | id (= auth.users), display_name, timezone, status, age_assurance |
| `preferences` | daily_minutes, correction_mode, support_language, audio |
| `user_role` | user_id, role. Alterada só pelo servidor |
| `learning_event` | id, user_id, type, source, occurred_at, targets[], evidence, context, content_version, schema_version, idempotency_key |
| `evidence_bucket` | user_id, alvo, mês, dimensões da evidência, contagem, soma da confiança |
| `engine_checkpoint` | user_id, as_of, state (jsonb), engine_version, rules_version |
| `evidence_adjustment` | user_id, alvo, mês, dimensões, sinal, motivo, criado_em |
| `objective_state` | user_id, objective_id, state, alpha, beta, contexts, last_evidence_at, needs_review, as_of, engine_version |
| `skill_estimate` | user_id, skill, level_low, level_high, confidence |
| `difficulty` | user_id, component_id, status, opened_at, evidence_ids[] |
| `vocab_item` | user_id, sense_id, surface, context_snippet, origin, status |
| `review_card` | vocab_item_id, direction, fsrs_state (jsonb), due_at |
| `review_log` | card_id, rating, reviewed_at, elapsed |
| `study_session` | user_id, planned (jsonb), started_at, active_seconds |
| `attempt` | user_id, exercise_id, content_version, response, verdict, confidence, help_used, feedback (jsonb), idempotency_key |
| `assessment` | user_id, kind, blueprint_version, status, result |
| `placement` | user_id, idempotency_key, content_version, answers, result. Um registro por teste de nível feito; vale o mais novo |
| `onboarding` | user_id, step (`placement_skipped` ou `tutorial_seen`). O que não oferecer de novo |
| `tutor_thread`, `tutor_message` | conversa, resumo, expires_at |

Níveis, módulos, unidades, aulas, objetivos e exercícios são **arquivos** referenciados por ID e versão.

## 3. Narrativa

```mermaid
erDiagram
  PROFILE ||--o{ PLAYTHROUGH : joga
  CAMPAIGN_VERSION ||--o{ PLAYTHROUGH : fixa
  PLAYTHROUGH ||--|| SAVE_SNAPSHOT : resume
  PLAYTHROUGH ||--o{ NARRATIVE_ACTION : registra
  PLAYTHROUGH ||--o{ DIALOGUE_TURN : contem
```

| Tabela | Campos principais |
|---|---|
| `campaign_version` | campaign_id, version, status, checksum, engine_min |
| `playthrough` | id, user_id, campaign_id, version, status, revision |
| `narrative_action` | playthrough_id, seq, type, payload, idempotency_key |
| `save_snapshot` | playthrough_id, seq, state (jsonb), engine_version |
| `dialogue_turn` | playthrough_id, scene_id, npc_id, player_text, npc_text, npc_source, intent, reported, expires_at |

Evidências, relacionamentos e fatos ficam em `save_snapshot.state`. Normalizá-los criaria esquema por campanha.

**Segredo:** `save_snapshot`, `narrative_action` e `campaign_version` **não são legíveis pelo cliente**, nem pelo dono. A API devolve só a visão permitida.

## 4. Operação

| Tabela | Uso |
|---|---|
| `ai_usage` | user_id, feature, model, tokens, custo estimado, status, prompt_version |
| `ai_quota` | escopo, janela, limite, consumido |
| `ai_cache` | chave, feature, versão, saída. **Só para entrada escrita por nós**; nunca texto do aluno nem fala gerada |
| `deletion_ledger` | id da conta apagada, data. Usado após restaurar backup |
| `content_release` | pacote, versão, publicado_por, publicado_em |
| `content_report` | exercício ou cena, motivo, estado |
| `problem_report` | user_id, description, page, device, screenshot (JPEG em base64), resolved_at. Só a administração lê, por função |
| `audit_log` | ator, ação, alvo, metadados sem conteúdo sensível |
| `consent` | user_id, finalidade, versão do texto, data |
| `feature_flag` | chave, valor |

## 5. Integridade

- `UNIQUE (user_id, idempotency_key)` em eventos e `UNIQUE (playthrough_id, idempotency_key)` em ações.
- `playthrough.revision` evita dois dispositivos sobrescreverem um ao outro.
- Exclusão da conta em cascata a partir de `profile`.
- IDs de conteúdo não têm chave estrangeira; o **validador na CI** garante que nenhum ID publicado desapareça.

## 6. Índices iniciais

`learning_event (user_id, occurred_at desc)` · `learning_event USING gin (targets)` · `review_card (due_at) WHERE active` · `objective_state (user_id, state)` · `narrative_action (playthrough_id, seq)` · `attempt (exercise_id, content_version)` · `ai_usage (feature, created_at)`.

## 7. Isolamento

| Grupo | Cliente | Servidor |
|---|---|---|
| Perfil, preferências | Ler o próprio; alterar pela API (exceto papel e status) | Escreve |
| Vocabulário | Ler o próprio; alterar pela API | Escreve |
| Eventos, estados, resultados | Ler o próprio | **Só o servidor escreve** |
| Jogo e saves | Nenhum acesso direto | Tudo |
| Cotas, auditoria, cache | Nenhum | Tudo |

### Como o servidor acessa (T-23)

"RLS com o token do usuário" e "só o servidor escreve" se contradiziam: uma política que deixa o usuário escrever deixa também fabricar progresso. Solução:

| Operação | Credencial | Proteção |
|---|---|---|
| Leitura do próprio dado | Token do usuário, só dentro da API | **RLS ativa** |
| Escrita de evento, estado, jogo, cota | Credencial do servidor, chamando **poucas funções do banco** | A função recebe o usuário da sessão verificada, confere posse e valida |
| Tarefas administrativas | Credencial do servidor em módulo separado | Papel conferido + auditoria |

**Limite honesto:** a credencial do servidor passa por cima da RLS. Nessas funções a proteção é o código e os testes com dois usuários, não a RLS. Tabelas de usuário não dão permissão de escrita ao papel do cliente. Confirmar o desempenho na Fase 1.

## 8. Retenção e espaço

Esta tabela é a **referência única** de prazos.

| Dado | Prazo | Motivo |
|---|---|---|
| Eventos detalhados | 12 meses; depois baldes e retrato | Recálculo recente, menos dado |
| Respostas (`attempt`), testes de nível (`placement`) e textos do aluno | Até o usuário apagar ou excluir a conta | Portfólio, contestação e correção de item com defeito |
| Cartões e histórico de revisão | Enquanto o item existir | FSRS usa o histórico; ~0,5 MB por ano |
| Partida: retrato e ações | Enquanto a partida existir | Retomar o jogo |
| Diálogos do jogo | 90 dias após o último acesso à partida | Contexto; **retomar não depende deles**, só do retrato |
| Conversas com o tutor | 90 dias, com resumo pedagógico | Contexto |
| Registros técnicos e IP | 30 dias | Segurança |
| Avisos de erro e prints | 90 dias | Corrigir defeitos |
| Consumo de IA por pedido | 90 dias; depois total por mês | Custo |
| Auditoria administrativa | 24 meses | Responsabilização |
| Incidentes de dados | 5 anos | Resolução CD/ANPD 15/2024 |
| Backups | Até ~90 dias | Recuperação |
| Áudio do aluno | Não armazenado | — |

**Excluir a conta:** bloqueio imediato, apagamento em até 7 dias e registro em `deletion_ledger`. Restaurou backup? A lista é aplicada **antes** de reabrir o acesso. Os backups que ainda contêm a pessoa vencem em até ~90 dias.

**Capacidade (estimativa, a medir).** Eventos: ~700 bytes com índices; uso médio (1.980 por mês) gera ~16,6 MB por ano e intenso (6.000), ~50 MB. Respostas, diálogos, ações, revisões e consumo somam por hipótese mais 50%: **~25 MB por ano** no médio e ~75 MB no intenso. Com 400 MB úteis, o plano grátis suporta cerca de **16 usuários médios por ano**, ou 5 intensos.

## 9. Evolução do esquema

Migrations só para frente, em duas etapas (adicionar → migrar → remover). JSON sempre com `schema_version` e leitor compatível com a versão anterior.
