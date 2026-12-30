# AI Gateway

**Responsabilidade:** única porta para qualquer modelo. Ameaças em [ai-security.md](../security/ai-security.md).

## 1. Contrato interno

```ts
interface AiGateway {
  run<T>(req: {
    feature: "npc" | "tutor" | "writing" | "gloss" | "exercise";
    input: unknown;            // validado por esquema da função
    userId: string;            // para cota; nunca vai ao provedor
    dataClass: "synthetic" | "user_content";
  }): Promise<{ status: "ok"; data: T; meta: Meta }
             | { status: "fallback"; reason: Reason }>;
}
type Reason = "not_available"      // conta sem IA
            | "disabled"           // desligada pela administração
            | "quota_exhausted"    // traz resetsAt
            | "provider_down" | "timeout"
            | "invalid_output"     // esquema ou regra
            | "blocked"            // política de dados ou filtro
            | "uncertain";         // confiança abaixo do mínimo
```

Quem chama não conhece provedor nem modelo, e é obrigado a tratar `fallback`.

## 2. Etapas

```mermaid
flowchart LR
  A[Função ligada?] --> B[Tamanho e cota] --> C[Remover dados pessoais] --> D[Política de dados] --> E[Cache] --> F[Provedor com timeout] --> G[Esquema Zod] --> H[Regras da função] --> I[Registrar consumo]
  B & D & F & G & H -. falha .-> X[Alternativa sem IA]
```

**Política de dados:** `user_content` só pode ir a provedor marcado como `noTraining: true`. O plano gratuito do Gemini **não** se enquadra. Exceção única: a conta do Renato, ciente de que o Google pode usar e ler esses textos. Desde 29/12/2026 o provedor em uso é a OpenAI, paga (C-34), que [não treina com dados da API por padrão](https://developers.openai.com/api/docs/guides/your-data) e guarda registros de abuso por até 30 dias. **A IA segue ligada só na conta do Renato** (T-18), porque o saldo é dele; as demais recebem `fallback` com motivo `not_available`.

**Em uso:** só a função Escrita (`packages/ai-gateway/src/writing.ts`), com `store: false`, saída em esquema estrito e descarte de correção que cite trecho não escrito pela pessoa.

## 3. Configuração por função

| Função | Entrada máx. | Saída máx. | Timeout | Cache | Sem IA |
|---|---|---|---|---|---|
| NPC | 3.000 tokens | 300 | 6 s | Não | Fala escrita da cena |
| Tutor | 3.000 | 500 | 20 s, em partes | Não | Explicação da aula e pergunta guardada |
| Escrita | 3.000 caracteres | 1.500 | 20 s | **Não**; o resultado fica na resposta do aluno | Lista de autoverificação |
| Glosa | 500 | 200 | 5 s | Compartilhado só para frase escrita por nós | Dicionário local |
| Exercício extra | 1.500 | 800 | 25 s | Por objetivo, sem dado do aluno | Banco de exercícios |

Uma nova tentativa no máximo, só para erro transitório, dentro do mesmo tempo total. Após 5 falhas em 1 min, o provedor é suspenso por 60 s.

## 4. Resposta combinada do NPC

```ts
const NpcOutput = {
  reply: "string, ≤ 60 palavras",
  intent: "um dos ids permitidos | 'none'",
  usedFactIds: "string[]",
  language: [{ excerpt, suggestion, type, componentId, confidence }],  // ≤ 3
  vocabulary: [{ start, end, senseHint }]                               // ≤ 5
};
```

Verificações após o esquema:

1. `intent` está na lista da cena.
2. `usedFactIds` ⊂ fatos enviados.
3. Resposta não contém termos proibidos da cena (lista só no servidor).
4. Nomes próprios, horários e números pertencem à lista permitida, ou foram digitados pelo jogador e não são de personagem.
5. `excerpt` existe no texto do jogador.
6. `componentId` existe na taxonomia.

Falhou em 1 a 4: descarta a resposta **inteira** e usa a fala escrita. Falhou em 5 ou 6: descarta só o feedback.

Essas verificações **não garantem** que a fala seja verdadeira ou inofensiva. O que cada uma deixa passar está em [ai-security.md](../security/ai-security.md), seção 3.

Uma chamada economiza requisições, mas mistura papéis. Se a avaliação mostrar piora no personagem ou na correção, separar em duas (H-14).

## 5. Contexto do tutor

`pergunta` + `aula atual (resumo)` + `exercício e resposta` + `até 5 dificuldades` + `últimas 6 mensagens` + `resumo do restante`. Orçamento de 3.000 tokens, com corte nessa ordem inversa. O resumo é refeito a cada 10 mensagens.

## 6. Prompts

Arquivos versionados (`npc.v3`), com esquema e casos de teste. Mudança de prompt ou modelo **exige rodar a avaliação** e fica registrada em cada uso.

## 7. Cotas

A regra antiga (ninguém passa de 20% da cota) deixaria **você, sozinho, com 80% parado**. Nova regra (T-25), com parâmetros configuráveis (H-23):

```
R   = limite diário do provedor, lido no painel
      (no pago: orçamento do mês ÷ 30 ÷ custo médio do pedido)
G   = 0,8 × R                 20% ficam para cenas já abertas, nova tentativa e margem
A   = contas com IA permitida que a usaram nos últimos 7 dias
T   = limite técnico por conta = 120/dia (soma dos limites por função)

A = 1        → limite = min(T, G)
A ≥ 2        → D = min(40, G ÷ 2) garantidos ao dono; L = G − D para os demais
2 ≤ A ≤ 5    → garantia g = 0,7·L ÷ (A−1);  pessoa usa até g + 50% do fundo
A ≥ 6        → garantia g = 0,5·L ÷ (A−1);  pessoa usa até g + 20% do fundo
fundo        = L − g·(A−1)
sempre       → limite da pessoa ≤ T
```

| Exemplo (R é **hipotético**) | Dono | Garantia dos demais | Limite dos demais |
|---|---|---|---|
| R = 50, 1 pessoa | 40 | — | — |
| R = 200, 1 pessoa | 120 | — | — |
| R = 200, 5 pessoas | 40 | 21 | 39 |
| R = 1.000, 20 pessoas | 40 | 20 | 96 |
| R = 200, 20 pessoas | 40 | 3 | **Insuficiente** |

- **Mínimo útil:** 10 pedidos por dia (uma conversa, uma escrita, três dúvidas). Se `g < 10`, não se divide mais: a IA fica com as contas mais antigas que cabem, `0,5·L ÷ 10`, e as demais usam o modo sem IA, com aviso.
- **Dono:** depois dos seus D, disputa o fundo com a mesma fração dos demais. No exemplo de 5 pessoas, chega a 58; no de 20 (R = 1.000), a 116.
- **Inativos:** após 7 dias sem uso saem de `A`. Ao voltar, usam o fundo naquele dia e contam no seguinte.
- **Simultâneos:** antes de chamar, uma única operação no banco reserva 1 unidade nos contadores de minuto global, dia global e pessoa. **Acima da garantia, exige também vaga no contador do fundo.** Sem isso, três pessoas poderiam consumir a garantia da quarta. Sem vaga: `fallback`. Se o provedor falhar antes de consumir, devolve.
- **Limite por minuto do provedor:** espera até 1 s; depois, alternativa sem IA.
- **Grátis (MVP):** só a sua conta tem IA (C-19, T-18). Logo `A = 1` e você usa tudo até T.
- **Pago:** o teto é em dinheiro. Reserva-se o custo máximo do pedido e acerta-se com o real. Alertas em 50% e 80%; corte em 100%.

Com ~US$ 0,00094 por pedido médio, US$ 10 por mês dão ~355 pedidos por dia: cabem você e até **12** pessoas com o mínimo útil, não 20.

## 8. Observabilidade

Por chamada: função, modelo, versão, tokens, latência, resultado, custo estimado. **Nunca** o texto do usuário. Amostras para melhoria exigem consentimento próprio.
