# Arquitetura do sistema

**Responsabilidade:** visão geral, módulos e fronteiras. Decisões em [decision-log.md](../decisions/decision-log.md).

## 1. Visão geral

```mermaid
flowchart TB
  subgraph Navegador
    AC[Academy<br/>React + Vite]
    ST[Stories<br/>React + Phaser 4]
    AD[Admin<br/>React]
  end
  subgraph Worker[Um Worker Cloudflare]
    API[API Hono]
    LE[learning-engine]
    NE[narrative-engine]
    GW[ai-gateway]
  end
  SB[(Supabase<br/>Postgres + Auth)]
  R2[(R2<br/>áudio, imagens, campanhas lacradas)]
  AI[Provedores de IA]
  AC & ST & AD --> API
  API --> LE & NE & GW
  LE & NE --> SB
  NE --> R2
  GW --> AI
  ST -. recursos liberados .-> R2
```

É um **monólito modular**: um processo, com limites claros entre pacotes. Sem microserviços nem filas dedicadas.

## 2. Decisões estruturais

| Decisão | Motivo |
|---|---|
| Aplicações sem renderização no servidor (T-02) | Tudo atrás de login; evita limite de CPU |
| Um domínio, quatro caminhos: `/academy`, `/stories`, `/admin`, `/api` (T-13) | Sessão única com cookie `HttpOnly`; sem CORS. São construídas e publicadas como pacotes separados |
| Motor narrativo **executa no servidor** (T-05) | O aplicativo não envia segredos ao navegador (AC-08) |
| Texto em HTML, cena em canvas (T-04) | Dicionário e acessibilidade |
| Lógica de domínio em TypeScript puro | Testável, portátil, independente de fornecedor |

**Concessão assumida:** mesma origem significa que uma falha de XSS em uma aplicação alcança a outra. Mitigação: CSP restritiva e nenhuma renderização de HTML vindo de usuário ou IA. O cookie usa o prefixo `__Host-`, que o prende a este endereço; sair de uma aplicação sai das duas; dados locais têm prefixo por aplicação, o que organiza mas **não isola**. A alternativa, subdomínios separados, exigiria cookie mais amplo ou dois logins.

**Concessão assumida:** motor no servidor exige rede a cada decisão. Compensamos com pré-carga dos trechos já liberados e reenvio de **uma** ação pendente. Não há modo offline.

## 3. Pacotes

```
praticy/
  apps/
    academy/  stories/  admin/  api/
  packages/
    learning-engine/   # regras puras: eventos → estado → recomendação
    narrative-engine/  # interpretador, validador, explorador de estados
    ai-gateway/        # provedores, cotas, validação, prompts versionados
    contracts/         # esquemas Zod compartilhados
    database/          # migrations, políticas, repositórios
    ui/                # design system
    lexicon/           # tokenização, expressões, glosas
  content/
    curriculum/        # YAML versionado
    demo-episode/      # episódio-teste, pode ser lido
    campaigns/         # histórias; sealed/ não deve ser aberta por Renato
  tools/               # compilar, validar, gerar áudio
  docs/
```

Mudanças em relação à estrutura sugerida:

- `apps/api` é explícita: a autoridade fica em um só lugar.
- `contracts` e `lexicon` substituem `shared`, nome que tende a acumular de tudo.
- `auth` não vira pacote: é middleware da API mais Supabase.
- **Campanhas ficam em `content/campaigns/<id>/`, no mesmo repositório público** (C-20). A pasta `sealed/` traz aviso e é marcada para o GitHub recolher as diferenças. Isso evita leitura acidental, não impede quem quiser ler.
- Turborepo **não entra no início**: `pnpm -r` basta para poucos pacotes. Adotar se a CI passar de ~5 min.

### Regra de dependência

`apps → packages → contracts`. `learning-engine` e `narrative-engine` não importam banco, React, Phaser, Hono nem provedor de IA. Eles não se conhecem: conversam por eventos.

## 4. Fluxo de uma fala livre

```mermaid
sequenceDiagram
  participant J as Jogador
  participant A as API
  participant N as narrative-engine
  participant G as ai-gateway
  participant L as learning-engine
  J->>A: texto livre (cena, idempotencyKey)
  A->>N: carregar estado e contexto permitido
  N-->>A: fatos liberados, intenções possíveis, personagem
  A->>G: pedido estruturado
  G-->>A: resposta validada ou alternativa escrita
  A->>N: aplicar intenção validada
  N-->>A: novo estado e efeitos
  A->>L: eventos linguísticos validados
  A-->>J: fala, efeitos visíveis, feedback conforme o modo
```

O modelo **sugere**; o motor **decide**.

## 5. Comparação da stack proposta

| Proposto | Decisão | Motivo resumido |
|---|---|---|
| Next.js | **Trocar** por Vite + React + Hono (C-17) | [infrastructure-research.md](../research/infrastructure-research.md) |
| TypeScript | Manter | Contratos compartilhados |
| Phaser 3 | **Trocar** por Phaser 4 | Versão atual e estável |
| Tailwind CSS | Manter | Produtividade; tokens do design system como fonte |
| PostgreSQL/Supabase/Auth | Manter | RLS, autenticação e região São Paulo |
| Supabase Storage | **Trocar** por R2 | 10 GB e saída gratuita, contra 1 GB e 5 GB |
| Gemini API | Manter, com ressalva de termos | [ai-providers.md](../research/ai-providers.md) |
| FSRS | Manter (ts-fsrs) | MIT e ativo |
| Zod | Manter | Contratos e saída de IA |
| pnpm Workspaces | Manter | — |
| Turborepo | Adiar | Sem necessidade demonstrada |
| Vitest, Playwright, GitHub | Manter | — |
| Vercel | **Trocar** por Cloudflare | Uso comercial e arquivos estáticos |

## 6. Evolução

| Sinal | Ação |
|---|---|
| CPU p95 > 7 ms | Workers pago (US$ 5) antes de otimizar |
| Banco > 350 MB | Supabase Pro. Compactar só ajuda com eventos de mais de 12 meses |
| Tarefas longas frequentes | Fila gerenciada |
| Sair da Cloudflare | Hono roda em Node; R2 é compatível com S3 |
