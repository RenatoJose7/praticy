# Motor narrativo

**Responsabilidade:** modelo de execução, validação e salvamento. O formato dos arquivos está em [content-schema.md](content-schema.md).

## 1. Conceitos

| Conceito | Definição |
|---|---|
| **Cena** | Unidade de apresentação e interação |
| **Fato** | Afirmação verdadeira do mundo, com ID |
| **Exposição** | O jogador teve contato com o fato |
| **Percepção** | O jogador agiu demonstrando conhecer o fato |
| **Variável** | Estado finito: booleano, enumeração ou inteiro com limites |
| **Intenção** | Significado permitido para texto livre na cena |
| **Efeito** | Mudança declarada de estado |

## 2. Execução

`(estado, ação) → (novo estado, efeitos, visão)`. Função **pura e determinística**. Sem relógio nem aleatoriedade não registrada.

Tipos de ação: `choose`, `examine`, `move_to`, `speak_intent`, `continue`. Movimento livre pelo mapa é local; só interações vão ao servidor.

## 3. Condições

Somente: `all`, `any`, `not`, `eq`, `gte`, `lte`, `exposed(fato)`, `perceived(fato)`, `visited(cena)`. Sem expressões livres nem código.

Isso mantém o espaço de estados finito e analisável.

## 4. Validador

| Verificação | Método | Bloqueia publicação? |
|---|---|---|
| Referência inválida | Resolução de IDs | Sim |
| Diálogo ou variante ausente | Completude | Sim |
| Variante que perde fato | Comparação de `facts`, números e nomes | Sim |
| Evento inacessível | Exploração de estados | Sim |
| Condição impossível | Nunca verdadeira na exploração | Sim |
| Final inalcançável | Busca de caminho | Sim |
| Beco sem saída | Estado sem ação e sem final | Sim |
| Caminho sem IA até um final | Exploração sem `speak_intent` | Sim |
| Fato decisivo com uma só oportunidade | Contagem | Sim |
| Fala livre em cena com `reveals: true` | Leitura da cena | Sim |
| Recurso ausente ou sem licença | Manifesto | Sim |
| **Spoiler** no pacote público | Busca de segredos marcados | Sim |
| Continuidade | Regras + leitura por IA independente | Aviso |

**Limite:** 20 variáveis booleanas dão até ~1 milhão de combinações. `exposed`, `perceived` e `visited` também são estado e multiplicam isso; entram na conta **só os que alguma condição lê**, e só estados alcançáveis. O tamanho real será medido na fatia. Se a exploração passar de 2 milhões de estados ou 60 s, o validador divide por capítulo, com contratos de entrada e saída. Isso reduz a garantia e aparece no relatório.

**O que o validador prova:** estrutura, dentro do modelo declarado. **O que não prova:** que a história faz sentido, que o jogador entendeu ou que o texto combina com o fato marcado.

## 5. NPC

```yaml
npc: npc.example
voice: "frases curtas, ironia leve"
motivation: "quer terminar o turno sem problemas"
mood: calm                     # muda só por efeito do motor
relations: { player: trust.example }
knows: [fact.a, fact.b]
hides: [fact.c]
reveal:
  fact.b: { when: { gte: [trust.example, 2] } }
deflect: ["I'd rather not talk about that."]
```

Montagem do pedido à IA:

- **Vai:** voz, emoção, resumo da conversa, fatos de `knows` já liberados, intenções da cena.
- **Não vai:** `hides`, condições, destinos, finais, outros personagens, existência do segredo.
- Se a pergunta toca em tema sensível, o **motor** escolhe `deflect`. O modelo não decide. O reconhecimento usa lista de termos e pode falhar com paráfrase; nesse caso a IA responde **sem** conhecer o segredo.

## 6. Salvamento

- Cada ação confirmada é gravada com sequência; o retrato do estado é atualizado junto.
- O cliente envia `revision`. Se divergir, recebe 409 e recarrega a visão, sem perder a decisão mais antiga.
- Falha de rede: **uma** ação pendente no aparelho, reenviada com a mesma chave. Até a confirmação, a cena não avança. Vence a primeira ação confirmada.
- "Confirmada" significa gravada no servidor. O que o jogador escolheu e não foi confirmado pode se perder, e a tela mostra isso.

### Atualização de campanha

| Mudança | Tratamento |
|---|---|
| Texto, áudio, imagem | Versão de correção (`1.0.x`): todos recebem |
| Nova cena opcional | Versão menor: migração automática e testada |
| Muda variáveis ou estrutura | Versão maior: partidas em andamento **permanecem na antiga** |

### Publicar, retirar e reverter

| Situação | Partidas novas | Partidas em andamento |
|---|---|---|
| Publicar | Usam a nova | Regra da tabela acima |
| Reverter correção de texto | Voltam à anterior | Voltam também: os IDs e variáveis são iguais |
| Reverter versão menor ou maior | Voltam à anterior | **Não voltam**: o salvamento novo pode não caber na antiga. Corrige-se para a frente |
| Retirada urgente (direitos, conteúdo grave) | Bloqueadas | Pausadas, com mensagem e opção de recomeçar quando houver substituta |

Estados da versão: `draft → validated → published → retired`, ou `withdrawn` na urgência.

Versões com partidas ativas não são apagadas. Migração: `migrate(estado, de, para)` + validação; se falhar, a partida continua na versão antiga. IDs publicados nunca mudam de sentido.

## 7. Proteção de segredos

1. A campanha compilada é lida só pelo servidor. O arquivo-fonte está no repositório público (C-20): a proteção vale para quem joga, não para quem procura no GitHub.
2. O cliente recebe apenas a visão atual e recursos já liberados.
3. Nomes de arquivos e IDs são opacos (`a_9f2c.webp`), pois nome também revela.
4. Recursos futuros não são pré-carregados se a simples existência for reveladora.
5. Mensagens de erro e registros usam IDs opacos.

**Limite honesto:** o administrador do sistema sempre *pode* ver tudo. A proteção para você depende também de processo ([narrative-validation.md](../testing/narrative-validation.md)).
