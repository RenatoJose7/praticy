# Esquema de conteúdo

**Responsabilidade:** formato dos arquivos de currículo e campanha. Os exemplos são **fictícios** e não pertencem a nenhuma campanha.

## 1. Ciclo

`YAML → validação → anotação lexical → áudio → pacote JSON com checksum → publicação`

O pacote é imutável. Publicar é apontar para uma versão; reverter é apontar para a anterior. Em campanhas com partidas abertas há [exceções](narrative-engine.md).

## 2. Currículo

```
content/curriculum/
  taxonomy.yaml
  placement/a1.yaml        # teste de nível: um arquivo por bloco, com uma revisão para o bloco inteiro
  b1/m1-experience/u02-how-long/
    unit.yaml
    lessons/01-encounter.yaml
    assessment.yaml        # gabarito só no servidor
```

```yaml
id: ex.b1.u02.l03.e05
type: free_text
objective: obj.b1.duration-to-present
components: [grammar.for-since]
strength: free
prompt_en: "A new colleague asks about your job. Say how long you have done it."
support_pt: "Conte há quanto tempo você faz seu trabalho."
grading:
  mode: rubric
  must_have: ["indica duração até o presente"]
  accept:
    - "I've worked here for three years."
    - "I've been working here since 2022."
    - "I started three years ago and I'm still here."
  notes: "A terceira forma responde bem, mas não demonstra a estrutura."
status: draft        # draft | ai_reviewed | pilot | human_validated | retired
review: { grammar: null, naturalness: null, level: null, human: null }
```

Note a distinção entre **cumprir a tarefa** e **demonstrar a estrutura**: a terceira resposta é correta e não vale como evidência gramatical.

## 3. Campanha

```
<campanha>/
  public.yaml      # título, premissa, gênero, faixa, avisos
  sealed/
    world.yaml     # fatos, variáveis, personagens, finais
    chapters/01/scene-010.yaml
    assets.yaml
```

```yaml
# public.yaml
id: demo-episode
version: 0.1.0
engine_min: 1.0.0
title: "The Late Desk"
premise: "Você cobre o turno da noite em uma recepção quase vazia."
genre: [everyday, mystery]
levels: { recommended: B1, supported: [A2+, B1, B2] }
duration_min: 15
content_notes: []
```

```yaml
# cena
id: scene.demo.010
mode: illustrated
reveals: false               # true proíbe free_speech na cena
lines:
  - id: line.demo.010.1
    speaker: npc.clerk
    facts: [fact.demo.office-hours]
    text:
      base: "The office upstairs closes at six. Nobody stays late."
      simple: "The office upstairs closes at six. Nobody is there after six."
    audio: auto
    tone: neutral
interactions:
  - id: act.ask-more
    kind: free_speech
    npc: npc.clerk
    max_turns: 6             # padrão 6, máximo 12
    intents:
      - id: intent.ask-hours
        examples: ["When does it close?", "Is anyone up there?"]
        effects: [{ expose: fact.demo.office-hours }]
    fallback_lines: [line.demo.010.f1, line.demo.010.f2]
  - id: act.leave
    kind: choice
    label: "Go back to the desk."
    goto: scene.demo.020
```

**Como está no código (29/12/2026):** a cena também aceita `music` (`faint`, `above`, `here`), a campanha aceita `pose`, e o arquivo de palco aceita `party`. O dicionário comum fica em `content/lexicon/words.yaml`: `pnpm content:build` recusa história com palavra sem tradução.

## 4. Token anotado (gerado e revisado)

```json
{ "line": "line.x", "tokens": [
  { "i": 2, "text": "figure", "lemma": "figure out", "span": "s1", "pos": "phrasal verb",
    "glossPt": "descobrir, entender", "glossEn": "to understand after thinking", "level": "B1" },
  { "i": 3, "text": "out", "span": "s1" } ] }
```

## 5. Regras

- ID permanente, em inglês, minúsculo e com pontos.
- Texto do aluno e marcação HTML **não** entram em conteúdo.
- Entram no pacote itens `pilot` ou `human_validated`, com as revisões de IA preenchidas. `human_validated` exige nome ou código de quem conferiu; sem revisor, nada recebe esse estado.
- Tempo e nomes em falas são declarados em `facts`, para comparação entre variantes.

## 6. Arquivos ou painel?

| | Arquivos no Git | Painel administrativo |
|---|---|---|
| Custo inicial | Baixo | Alto |
| Revisão e histórico | Nativos | A construir |
| Validação | Na CI | A construir |
| Autor não técnico | Difícil | Fácil |

**Decisão (T-09):** arquivos no Git, com painel só para o que muda sem programar. Reavaliar se houver autor não técnico recorrente.

| Função administrativa | No início |
|---|---|
| Usuários: ver situação, bloquear, encerrar sessões | Painel, sem textos do aluno |
| Conteúdo e campanhas: escrever, versionar, revisar | Git; a revisão fica registrada no arquivo |
| Publicar, reverter, retirar | Painel |
| Recursos e licenças | Fichas no Git, conferidas na CI |
| Relatos pedagógicos e falhas | Painel |
| Consumo, limites e cotas | Painel |
| Provedor e modelo | Configuração com registro; chave só no cofre do fornecedor |
| Auditoria | Painel, só leitura |
| Monitoramento técnico | Painéis dos fornecedores |

## 7. Produção de conteúdo

| Etapa | Responsável | Porta |
|---|---|---|
| 1. Objetivo e tarefa | Currículo aprovado | Aprovação |
| 2. Rascunho | IA | — |
| 3. Esquema, IDs, duplicatas, cobertura lexical | Automático | Bloqueia |
| 4. Resolver o exercício sem ver o gabarito | IA em sessão separada | Divergência volta à etapa 2 |
| 5. Gramática, naturalidade, nível, tradução | **Segunda IA independente**, de preferência outro modelo, citando a regra | Bloqueia |
| 6. Áudio e acessibilidade | Transcrição automática comparada ao texto; você ouve amostra | Bloqueia |
| 7. Publicação | Você aprova o lote pelo relatório | Registro |
| 8. Relatos e correção | Todos | Fila |

**Limite (C-23):** sem revisor humano proficiente, erros que soam naturais às duas IAs podem passar. O conteúdo aparece como "Piloto: revisado por IA", **nunca** "validado". Para compensar: respostas incertas não contam, a contestação fica sempre visível e pontos gramaticais precisam citar uma referência confiável.

Sinais para revisão: mais de 40% de erro, mais de 5% de contestação, tempo anormal ou alternativas repetidamente aceitas.
