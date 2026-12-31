# Contratos de API

**Responsabilidade:** fronteira entre aplicações e servidor. Os esquemas aqui são especificação; os definitivos serão Zod em `packages/contracts`.

## 1. Convenções

- Base `/api/v1`, JSON, datas em ISO 8601 UTC.
- Sessão por cookie `HttpOnly; Secure; SameSite=Lax`; escrita exige verificação de `Origin`.
- Escritas com efeito exigem `Idempotency-Key`.
- Erro: `{ error: { code, message, retryable, details? } }`.
- Campos desconhecidos são recusados na escrita.

| Código | HTTP | Significado |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Entrada inválida |
| `UNAUTHENTICATED` / `FORBIDDEN` | 401 / 403 | — |
| `REVISION_CONFLICT` | 409 | Save alterado em outro dispositivo |
| `QUOTA_EXCEEDED` | 429 | Com `resetsAt` e função |
| `AI_UNAVAILABLE` | 503 | Com `reason`: `not_available`, `disabled`, `provider_down`; usar alternativa |
| `CONTENT_WITHDRAWN` | 410 | Versão retirada; traz a opção de continuar |

## 2. Rotas

| Método e rota | Função |
|---|---|
| `GET /me`, `PATCH /me/preferences` | Perfil |
| `POST /me/export`, `DELETE /me` | Direitos do titular (exige login recente) |
| `GET /study/today?minutes=30` | Sessão montada, com motivos |
| `GET /curriculum/:level`, `GET /lessons/:id` | Conteúdo publicado, **sem gabarito** |
| `POST /attempts` | Envia resposta e recebe correção |
| `POST /attempts/:id/dispute` | Contestação |
| `GET /placement`, `POST /placement`, `POST /placement/skip` | Teste de nível: primeiro bloco e resultado; próximo bloco ou resultado final; dispensar o convite |
| `POST /tutorial/seen` | Tutorial visto ou pulado; `GET /study/today` devolve `tutorialSeen`, além de `experience` (etapa e XP) e `stories` (terminadas e total) e `resume` (aula ou história no meio, a mais recente). `GET /lessons/:id` traz `resumeAt`, o primeiro exercício sem resposta |
| `POST /assessments`, `POST /assessments/:id/submit` | Avaliações |
| `GET /reviews/due`, `POST /reviews` | Revisão espaçada |
| `GET /vocabulary`, `POST /vocabulary`, `PATCH /vocabulary/:id` | Dicionário pessoal |
| `POST /writing/feedback` | Correção da IA para um texto já respondido. Sem IA, devolve `review: null` e o motivo |
| `POST /tutor/threads/:id/messages` | Tutor (streaming) |
| `GET /insights` | Competências, objetivos e evidências |
| `GET /stories` | Catálogo sem spoiler |
| `POST /stories/:id/playthroughs` | Inicia |
| `GET /playthroughs/:id/view` | Visão atual permitida |
| `POST /playthroughs/:id/rewind` | Depois do fim, nova partida a partir de uma conversa já vista |
| `POST /playthroughs/:id/actions` | Escolha, movimento relevante, exame |
| `POST /playthroughs/:id/speech` | Texto livre |
| `POST /lexicon/contextual` | Glosa por IA, sob pedido |
| `GET /ai/status` | Cotas e funções ativas |
| `POST /reports` | Aviso de erro com print opcional; 1 a cada 3 minutos e 20 por dia, por conta |
| `POST /admin/accounts/lookup`, `PUT /admin/accounts/block` | Buscar por e-mail exato e alterar o bloqueio por ID. Só administradores ativos. Exclui administradores e contas em exclusão. Cada mudança registra ator, alvo e transição na auditoria. |
| `GET /admin/reports`, `GET /admin/reports/:id/screenshot`, `PUT /admin/reports/:id` | Ler e resolver avisos |
| `/admin/*` | Conteúdo, relatos, limites, auditoria |

## 3. Contratos centrais

### Tentativa

```ts
type AttemptRequest = {
  exerciseId: string; contentVersion: string;
  response: { kind: "choice"; optionId: string }
          | { kind: "text"; text: string }              // ≤ 2.000 caracteres
          | { kind: "speech"; transcript: string; durationMs: number };
  helpUsed: ("hint" | "dictionary" | "tutor")[];
  latencyMs: number;
};
type AttemptResult = {
  verdict: "correct" | "acceptable_alternative" | "incorrect" | "uncertain";
  gradedBy: "rule" | "accepted_list" | "ai";
  confidence: number;
  feedback: { type: "error" | "unnatural" | "alternative";
              excerpt: string; suggestion: string; explanationPt: string }[];
  stateChanges: { objectiveId: string; from: string; to: string }[];
};
```

### Visão da cena

```ts
type SceneView = {
  aiState: "on" | "not_available" | "disabled" | "quota_exhausted" | "provider_down";
  playthroughId: string; revision: number; sceneId: string; // id opaco
  presentation: { mode: "topdown" | "illustrated" | "cinematic"; assets: AssetRef[] };
  lines: AnnotatedLine[];       // tokens e glosas já resolvidos
  interactions: { id: string; label: string; kind: string }[];
  freeSpeech: { enabled: boolean; npcId?: string; turnsLeft?: number };
};
type ActionRequest = { revision: number; interactionId: string };
```

`interactions` lista só o que está disponível. **Nunca** se envia opção bloqueada, condição ou destino.

### Fala livre

```ts
type SpeechResponse = {
  npc: { text: string; tokens: Token[]; source: "ai" | "authored" };
  view: SceneView;
  feedback?: LanguageFeedback[];   // conforme o modo de correção
};
```

### Sessão de estudo

```ts
type StudyPlan = {
  minutes: number;
  blocks: { kind: "review" | "difficulty" | "lesson" | "production" | "closing";
            refId: string; minutes: number;
            reason: { code: string; evidenceIds: string[]; textPt: string } }[];
};
```

### Fila sem rede

| | Academy | Stories |
|---|---|---|
| O que funciona | Responder os exercícios **já carregados** | Nada novo: a decisão espera a rede |
| Fila | Até 50 respostas, em ordem | **Uma** ação por vez |
| Correção | Só depois de enviar; o gabarito não está no aparelho | — |
| Conflito | Não há: respostas só se somam | 409: descarta a pendente e mostra "a história continuou em outro aparelho" |
| Revisão espaçada | Se o cartão já foi revisto depois, grava-se sem reagendar | — |
| Avaliação de unidade | Exige rede para começar e entregar | — |
| Sair da conta | Avisa se há envio pendente e apaga a fila local | Igual |

Reenvio usa sempre a mesma `Idempotency-Key`.

## 4. Compatibilidade

Mudança aditiva mantém `v1`. Quebra cria nova versão por rota. O cliente envia `X-App-Version`; versão muito antiga recebe instrução para recarregar, nunca durante uma cena.
