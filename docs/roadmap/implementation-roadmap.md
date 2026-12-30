# Roadmap

**Responsabilidade:** ordem, dependências e critérios de saída. Inclui o mapa de dependências. **Nenhuma fase começa sem sua aprovação.**

Tamanho relativo: P, M, G, GG. Não há datas: sem medir seu ritmo, seriam invenção. A fatia vertical dará a primeira medida.

## 1. Mudança proposta em relação ao seu roadmap

Seu plano integra Academy e Stories só na Fase 6. A maior aposta do produto é justamente essa ligação. Proponho uma **fatia vertical logo após a fundação**, com conteúdo mínimo.

## 2. Dependências

```mermaid
flowchart LR
  F0[0 Pesquisa] --> F1[1 Fundação] --> FV[Fatia vertical]
  FV --> F2[2 Learning Engine] --> F3[3 Academy]
  FV --> C1[Conteúdo: piloto A1 + B1] --> F3
  FV --> F4[4 Motor de Stories] --> F5[5 Primeira campanha]
  C1 --> C2[Conteúdo: pares A1 + B1] --> F7
  F3 & F5 --> F6[6 Integração] --> F7[7 Expansão]
  F6 --> F8[8 Abertura]
  J[Consulta jurídica] -. recomendada .-> F8
```

Caminho crítico: **conteúdo, revisão cruzada e arte**, não o código.

## 3. Fases

| Fase | Tam. | Entrega | Critério de saída |
|---|---|---|---|
| **0. Pesquisa** | — | Estes documentos | Sua aprovação |
| **1. Fundação** | M | Monorepo, sessão, banco com RLS, AI Gateway simulado, CI, tokens visuais | AC-17; backup restaurado; IA desligável |
| **Fatia vertical** | M | Episódio de ~15 min, **1 aula de B1 e 1 de A1**, evento e recomendação | AC-01 a AC-09, AC-32, AC-33 |
| **2. Learning Engine** | M | Estados, dificuldades, FSRS, recomendador, cotas | AC-13 a AC-15, AC-26, AC-29, AC-38; ≥ 90% de ramos |
| **3. Academy** | **GG** | Diagnóstico, sessão, tutor; **piloto (2 unidades de A1, 2 de B1, 4 minimódulos da ponte)** e, se aprovado, lotes 2 e 3 | AC-10 a AC-12, AC-16, AC-28, AC-31, AC-34, AC-37; medidas do piloto; 8 semanas de uso com 6 unidades de B1 |
| **4. Motor de Stories** | G | Mapas, diálogos, dicionário, saves, validador | AC-18, AC-20, AC-21, AC-23, AC-27, AC-30; 5 jogadores no episódio-teste |
| **5. Primeira campanha** | **GG** | 90 a 150 min, adaptada e lacrada | Validação narrativa; 5 jogadores |
| **6. Integração** | M | Resumos, transferência entre contextos | AC-04 e AC-05 em uso real |
| **7. Expansão** | GG | Pares seguintes de A1 e B1, depois A2; novas Situações e Histórias; compactação antes de 12 meses de uso | Por par; AC-24, AC-25 |
| **Portão: antes da 1ª conta de terceiros** | P | Pode ocorrer em qualquer fase após a 1 | AC-19, AC-22, AC-35, AC-36; lista da [LGPD](../security/privacy-lgpd.md) |
| **8. Abertura** | G | Divulgação: idade, abuso, suporte | Lista da [LGPD](../security/privacy-lgpd.md); AC-19 |

## 4. Fatia vertical em detalhe

| Passo | Prova |
|---|---|
| 1. Entrar uma vez | Conta única |
| 2. Mapa pequeno + uma cena ilustrada | Direção visual |
| 3. NPC escrito, depois fala livre | Diálogo híbrido |
| 4. Consultar "figure out" | Dicionário por expressão |
| 5. Errar *for/since* | Detecção sem quebrar a cena |
| 6. Abrir a Academy | Recomendação com motivo |
| 7. Fazer exercício | Prática |
| 8. Usar em outra situação, dias depois | Transferência |

Também decide: Phaser 4, formato próprio contra Ink (H-08), Kokoro, latência e custo reais.

**Se você não quiser continuar jogando ao final, paramos e revemos o conceito antes da Fase 2.**

## 5. Em paralelo, sem código

- Teste externo inicial, antes de começar a usar (C-26).
- Consulta jurídica (P-09), recomendada antes da Fase 8.
- ~~Conteúdo público e licença do repositório~~: resolvidos em 29/12/2026 (C-39).

### Antes de aceitar a primeira pessoa além de você

O cadastro pode abrir antes da Fase 8 (C-18). Nesse momento, e não na Fase 8, precisam estar prontos: política de privacidade, exportação e exclusão (AC-22), bloqueio de conta (FR-604), backup restaurado, mensagens de conta sem IA (AC-19) e conferência das cláusulas de transferência internacional. A Fase 8 trata de divulgação.

### Conteúdo A1 e B1

Corre em paralelo ao código e nos dois níveis (C-03), por lotes de pares. Só se amplia depois das medidas do piloto. Se você aprovar P-02, a trilha de conteúdo muda para B1 primeiro; o resto do roadmap não muda.

### A fatia vertical não é o produto

| A fatia prova | A fatia **não** prova |
|---|---|
| O ciclo história → dificuldade → estudo funciona | Que ensina |
| Tecnologia, custo e latência reais | Que aguenta muita gente |
| Você quer continuar | Que outros querem |
| Os moldes de aula servem a A1 e B1 | Quanto custa produzir um nível |

Ela usa versões reduzidas de FR-002, FR-302 a 306, 308, 309, 311 e 401 a 406. A coluna "Fase" dos [requisitos](../requirements/functional-requirements.md) indica quando ficam **completos**.

### Caminho até C1 (C-27)

Só começa depois das 8 semanas de uso e com avanço em teste externo. Ordem: A2 → B2 → C1, um nível por vez.

| Antes de | Precisa existir |
|---|---|
| B2 | Forma legal de usar material real: link ou licença, sem copiar o texto |
| B2 e C1 | Revisão por pessoa, ao menos por amostra. IA revisando IA não basta para tom e naturalidade |
| Conversa por voz (P-16, suspensa) | Custo por minuto medido, plano pago e nova regra de privacidade para voz |

A conversa semanal com uma pessoa (C-28) não depende de código e pode começar já.

## 6. Critérios para parar ou mudar

| Sinal | Ação |
|---|---|
| Fatia não diverte | Rever o conceito |
| 8 semanas com menos de 3 dias por semana | Simplificar |
| Produção de uma unidade revisada consome tempo insustentável | Reduzir currículo ou contratar |
| Parecer jurídico contrário | Manter uso privado |

## 7. Fase 1: situação

| Tarefa | Situação |
|---|---|
| Repositório e CI | Monorepo pronto. CI escrita, **ainda não executada**: depende do envio ao GitHub |
| Contratos | Conta, erros, IA e evento de aprendizagem |
| Banco e RLS | Identidade e operação; testes com duas pessoas |
| Sessão | Cadastro, ativação, entrada, nova senha, sair de todos, exportar, excluir |
| AI Gateway simulado | Pronto e testado; nenhuma tela o usa. A divisão de cotas é da Fase 2 |
| Validador mínimo | Currículo. O de campanhas vem com o motor narrativo |
| Tokens visuais | Tema claro e escuro, controles básicos |
| Publicação de teste | **Não feita**: falta conta na Cloudflare e verificar o subdomínio no Resend. Supabase de teste criado e conferido em 29/12/2026 |

| Critério de saída | Situação |
|---|---|
| AC-17 | Passa no banco local, na API e no Supabase real (`pnpm supabase:check`, 76 verificações em 29/12/2026) |
| Backup restaurado | Passa com cópia do banco local, inclusive sem trazer de volta conta excluída. Falta o `pg_dump` real |
| IA desligável | Passa: vale na requisição seguinte |

A Fase 1 só fecha com a publicação de teste. O código da fatia vertical não depende dela.

## 8. Fatia vertical: situação

Autorizada em 29/12/2026. Código em `packages/{narrative-engine,learning-engine,content}` e `content/`.

| Passo da seção 4 | Situação |
|---|---|
| 1. Entrar uma vez | Pronto |
| 2. Mapa pequeno + cena ilustrada | Pronto: saguão em 2.5D com Phaser, andando por toque, WASD, setas ou botões. A ilustração aparece no catálogo e no fim |
| 3. NPC escrito, depois fala livre | Falas escritas e trechos em que a pessoa escreve. **Conversa livre com IA: falta** |
| 4. Consultar "figure out" | Pronto, sem IA |
| 5. Errar *for/since* | Pronto, por regra fixa: vale para todas as contas |
| 6. Recomendação com motivo | Pronto |
| 7. Exercício | Pronto: 1 aula de A1 e 1 de B1, com pista antes da resposta |
| 8. Usar em outra situação, dias depois | Pronto; volta após 2 dias |

**Acrescentado em 29/12/2026:** tradução de cada palavra, música, volta a uma conversa depois do fim, pose do personagem por história e correção por IA (C-34). A IA passou em `pnpm ai:check` com a OpenAI real (`gpt-6-luna`); falta medir a qualidade em textos variados.

**Painel principal da Academy:** redesenhado em 29/12/2026 (T-49).

**Falta também:** áudio das falas (Kokoro), contestar correção, segunda revisão independente do conteúdo (entregue ao Codex em 29/12/2026) e a sua avaliação (AC-09). O episódio tem cerca de 10 min, por estimativa, não 15.

O validador percorre 187 estados do episódio em menos de um segundo.
