# Eventos de aprendizagem

**Responsabilidade:** contrato entre aplicações e Learning Engine. O significado pedagógico está na [especificação](../requirements/learning-engine-spec.md).

## 1. Envelope

```ts
type LearningEvent = {
  id: string;                       // UUIDv7
  schemaVersion: 1;
  type: EventType;
  source: { app: "academy" | "stories"; feature: string; refId: string; contentVersion: string };
  occurredAt: string;
  receivedAt: string;               // definido pelo servidor
  idempotencyKey: string;
  targets: { kind: "objective" | "component" | "sense"; id: string }[];
  skill?: "reading" | "listening" | "speaking" | "writing";
  outcome?: "success" | "partial" | "failure" | "uncertain";
  evidence: {
    strength: "contact" | "recognition" | "guided" | "free" | "transfer";
    helpUsed: string[];
    classifier: "rule" | "ai" | "self";
    confidence: number;             // 0 a 1
  };
  contextKey: string;               // identifica a situação; conta contextos distintos
};
```

O usuário vem da sessão, **não do corpo**. O texto do aluno fica em `attempt` ou `dialogue_turn`, nunca no evento.

## 2. Tipos

| Tipo | Origem | Força |
|---|---|---|
| `answer.submitted` | Academy | conforme exercício |
| `language.error_detected` | ambas | conforme produção |
| `language.used_correctly` | ambas | `guided`, `free` ou `transfer` |
| `lexicon.lookup` | ambas | `contact` |
| `production.written`, `production.oral` | ambas | `free` |
| `comprehension.demonstrated` | Stories: agiu com base em um fato | `free` ou `recognition` |
| `review.completed` | Academy | recordação |
| `help.used` | ambas | reduz peso |
| `assessment.completed` | Academy | referência aos resultados |

## 3. Quem emite

Somente o **servidor**. O cliente informa ações; a API decide se geram eventos. Assim ninguém fabrica progresso pela rede.

## 4. Regras

1. Mesma `idempotencyKey`: gravado uma vez, mesma resposta.
2. O **conteúdo** de um evento nunca muda. Só existem quatro operações: gravar; anular com novo evento `event.voided` e motivo; compactar (seção 7); apagar com a conta.
3. `contextKey` de Stories é um código opaco, sem nome de cena.
4. `uncertain` é guardado, mas não altera domínio.
5. Classificação por IA com confiança < 0,7 vira `uncertain` (H-15).
6. Contestação aceita anula o evento e recalcula o estado.
7. `occurredAt` vindo de fila sem rede é aceito até 7 dias atrás e nunca no futuro; fora disso vale `receivedAt`.

## 5. Exemplo

```json
{
  "type": "language.error_detected",
  "source": { "app": "stories", "feature": "free_speech", "refId": "ctx_7f3a", "contentVersion": "1.0.0" },
  "targets": [{ "kind": "component", "id": "grammar.for-since" }],
  "skill": "writing",
  "outcome": "failure",
  "evidence": { "strength": "free", "helpUsed": [], "classifier": "ai", "confidence": 0.9 },
  "contextKey": "ctx_7f3a"
}
```

## 6. Processamento

Síncrono e na mesma transação: grava o evento e atualiza as projeções afetadas. A projeção também é refeita no primeiro acesso do dia, por causa do peso do tempo. Recalcular o histórico é uma rotina administrativa, usada ao mudar regras, dentro dos limites da seção 7. Com 2 mil eventos por mês por usuário, não há motivo para filas.

## 7. Compactação após 12 meses

**Problema encontrado na revisão:** os documentos prometiam recalcular tudo para sempre e, ao mesmo tempo, apagar eventos detalhados. As duas coisas não cabem juntas.

### O que se guarda

| Peça | Conteúdo | Prazo |
|---|---|---|
| **Eventos** | Completos | 12 meses |
| **Balde de evidência** | Usuário × alvo × mês × aplicação × tipo × competência × força × ajuda × classificador × resultado × repetição no dia: contagem e soma da confiança | Até excluir a conta |
| **Retrato** (*checkpoint*) | Estado por objetivo, datas de Demonstrado, Retido e Transferido, até 5 códigos de contexto, `engine_version`, `rules_version`, data | Até excluir a conta |
| **Ajuste** | Correção feita depois da compactação, com sinal, motivo e data | Até excluir a conta |

### Garantias

| Situação | Garantia |
|---|---|
| Últimos 12 meses | Estado = função(retrato, eventos, **ajustes**, versão, **data de referência**). Mesma entrada, resultado idêntico |
| Antes disso, **mudando pesos** já separados nos baldes | Recalculável por contagem |
| Antes disso, regra que dependa de ordem, dia exato, item ou texto | **Não recalculável.** Vale o retrato; a regra nova vale daí em diante |
| Auditar um resultado antigo | Mostra mês, tipo e quantidade; não mostra a resposta exata, salvo se ainda existir em `attempt` |

A data de referência é entrada obrigatória porque o peso cai com o tempo (H-12). Sem ela, dois cálculos em dias diferentes dariam resultados diferentes.

### Rotina (tudo em uma transação por usuário)

1. Calcular o estado com retrato + eventos + ajustes, **na data em que o estado atual foi calculado** (`as_of`), e comparar. Diferente: **parar e avisar**.
2. Gravar baldes e novo retrato, já com os ajustes incorporados.
3. Recalcular com o novo retrato + eventos restantes. Diferente: desfazer tudo.
4. Só então apagar os eventos vencidos.

### Corrigir evidência antiga

- **Ainda há evento:** `event.voided`.
- **Já compactado, com `attempt`:** cria ajuste negativo no balde de origem.
- **Já compactado, diálogo do jogo:** não dá para isolar. Anulam-se só os baldes de Stories daquele mês e alvo, se o erro for relevante; a evidência da Academy fica.
- **Exercício com defeito:** localizar por `attempt.exercise_id`. Por isso as respostas ficam guardadas por mais tempo que os eventos.

### Alternativas

| Opção | Custo por usuário médio | Avaliação |
|---|---|---|
| Guardar tudo no banco | ~16,6 MB por ano | Recálculo total; lota o plano grátis e guarda mais dado que o necessário |
| Arquivo frio no R2 | ~1 a 2 MB por ano, comprimido (estimativa) | Recálculo total com mais peças e mais um lugar para apagar |
| **Retrato + baldes** (T-24) | Menos de 1 MB por ano (estimativa) | Perde detalhe antigo; menor volume e menos dado pessoal |

**Quando implementar:** antes que qualquer conta complete 12 meses. **Não é remédio para banco cheio**: só alcança eventos velhos. Se o banco passar de 70% antes, a saída é o plano pago. Não entra na fatia vertical. Se surgir necessidade de pesquisa longa, a opção é o arquivo frio com consentimento próprio.

## 8. Taxonomia

`content/curriculum/taxonomy.yaml` lista objetivos e componentes. IDs são **permanentes**: renomear cria um novo com `replaces`. O validador recusa ID órfão.
