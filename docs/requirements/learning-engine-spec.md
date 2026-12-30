# Especificação do Learning Engine

**Responsabilidade:** regras pedagógicas compartilhadas. O contrato dos eventos fica em [learning-events.md](../architecture/learning-events.md).

## 1. Princípios

1. **Evento é fato; domínio é inferência.** Eventos não mudam; o estado é recalculável na janela de 12 meses ([garantias e limites](../architecture/learning-events.md)).
2. **Explicável:** toda recomendação cita suas evidências.
3. **Determinístico:** mesmo retrato, eventos, versão e data de referência geram o mesmo estado. IA só classifica entradas, com confiança.
4. **Conservador:** na dúvida, não declara domínio.

## 2. O que é modelado

- **Objetivo** (`obj.b1.duration-to-present`): capacidade comunicativa.
- **Componente** (`grammar.present-perfect-continuous`): gramática, som, conector.
- **Item lexical** (`sense:figure-out#discover`): um sentido.
- **Competência**: Reading, Listening, Speaking, Writing, mais Grammar e Vocabulary como diagnóstico.

## 3. Peso da evidência (hipótese H-02)

| Evidência | Peso |
|---|---|
| Consulta no dicionário, exposição | 0 (só contato) |
| Reconhecimento | 0,25 |
| Produção guiada | 0,60 |
| **Compreensão de texto ou áudio inédito**, com inferência ou resposta própria, no critério do objetivo | 1,00 |
| Produção livre sem ajuda | 1,00 |
| Produção livre em contexto novo | 1,25 |

Multiplicadores: com ajuda ×0,5; classificação por IA × confiança (0 a 1); repetição do mesmo item no mesmo dia ×0,25.

## 4. Estimativa de domínio

Modelo Beta com contagens ponderadas:

```
α = 1 + Σ peso × acerto
β = 1 + Σ peso × (1 − acerto)
domínio  = α / (α + β)
limite   = quantil 20% de Beta(α, β)
```

O **limite inferior** é usado nas decisões, porque pouca evidência não deve parecer certeza. Valores calculados por simulação:

| Histórico | Domínio | Limite 20% |
|---|---|---|
| 8 acertos de múltipla escolha | 0,75 | 0,58 |
| 3 produções guiadas certas | 0,74 | 0,56 |
| 4 produções livres certas | 0,83 | 0,72 |
| 4 livres certas, 1 errada | 0,71 | 0,58 |
| 4 reconh. + 3 guiadas + 3 livres, tudo certo | 0,87 | 0,79 |
| O anterior com 2 erros livres | 0,69 | 0,58 |

Oito acertos de múltipla escolha valem menos que quatro produções livres. É o comportamento desejado.

Duas evidências fortes certas dão limite 0,585; com IA a 0,9 de confiança, 0,563. Oito acertos de múltipla escolha também chegam a 0,585, mas não passam: falta a evidência forte.

**Tempo:** evidências com mais de 90 dias perdem metade do peso (H-12).

## 5. Estados

```mermaid
stateDiagram-v2
  [*] --> NaoVisto
  NaoVisto --> Introduzido: primeira exposição ensinada
  Introduzido --> EmDesenvolvimento: primeira produção
  EmDesenvolvimento --> Demonstrado: critérios A
  Demonstrado --> Retido: critérios B
  Retido --> Transferido: critérios C
  Demonstrado --> EmDesenvolvimento: 2 falhas novas e limite baixo
  Retido --> EmDesenvolvimento: falha repetida
```

- **A, Demonstrado:** limite ≥ 0,55 **e** ao menos 2 **evidências fortes** certas, sem ajuda, em 2 contextos. Evidência forte é produção livre (fala, escrita, gramática, vocabulário) ou compreensão de material inédito (leitura, escuta).
- **Volta a "Em desenvolvimento":** só com 2 falhas novas **e** limite < 0,45. O tempo, sozinho, nunca rebaixa: marca o objetivo como **"a revisar"**.
- **B, Retido:** evidência forte certa ao menos 7 dias após A.
- **C, Transferido:** sucesso em tarefa ou cena que não usou o conteúdo como treino.

**Não há porcentagem universal.** Os critérios variam por competência:

| Competência | Evidência obrigatória para A |
|---|---|
| Reading | 2 textos inéditos, com pergunta de inferência |
| Listening | 2 áudios inéditos, até 2 audições |
| Writing | 2 textos; o critério relevante da rubrica atendido |
| Speaking | 2 respostas livres com conteúdo compreendido; **não avalia pronúncia** |
| Grammar | produção livre com a estrutura **necessária**, não só presente |
| Vocabulary | recordação em contexto novo |

Quem mede cada competência sem IA, e o que fica limitado, está no [currículo detalhado](curriculum-a1-b1.md).

Os limiares são hipóteses e ficam em arquivo de configuração versionado. O nível herda o estado do conteúdo: enquanto as unidades não forem validadas por pessoa proficiente, toda estimativa leva o aviso "piloto".

## 6. Nível por competência

O nível é a proporção de objetivos do nível em "Demonstrado" ou melhor, com cobertura mínima:

- **Provável B1 em Writing**: ≥ 70% dos objetivos B1 de escrita demonstrados **e** ≥ 60% testados (H-13).
- Sem cobertura: "ainda não sabemos".
- Nunca se calcula média entre competências.

## 7. Dificuldades recorrentes

Abre quando há **3 ou mais erros** do mesmo componente, em **2 ou mais contextos**, em 30 dias. Fecha após 3 produções certas em 2 dias diferentes. Um deslize isolado não abre dificuldade; gera no máximo uma **sugestão leve** na próxima sessão: um exercício opcional, com o texto "apareceu uma vez". Só entra erro com confiança ≥ 0,7.

## 8. Revisão

- **Vocabulário:** FSRS, biblioteca ts-fsrs, parâmetros padrão e retenção desejada de 0,90 (ajustável).
- **O que o FSRS prova:** prevê melhor o esquecimento em milhares de coleções do Anki. Não prova que o aluno aprende mais.
- **Personalização dos parâmetros:** só com ≥ 1.000 revisões (H-09). No [benchmark público](https://github.com/open-spaced-repetition/srs-benchmark), o FSRS-7 padrão tem log loss 0,362 e o otimizado, 0,340: ganho real, mas não urgente.
- **Gramática e objetivos:** intervalos simples de 2, 7, 21 e 60 dias, com **exercício diferente** a cada vez. FSRS foi ajustado em cartões do Anki; aplicá-lo a habilidades seria extrapolação.
- Se a fila passar do tempo disponível, priorizar risco de esquecimento × utilidade; o resto é reagendado sem culpa.

## 9. Recomendação

```
prioridade = 0,35·risco_esquecimento + 0,30·dificuldade_ativa
           + 0,20·pré-requisito_do_próximo + 0,15·competência_defasada
```

Pesos iniciais arbitrários e configuráveis (H-10). Restrições: máximo de 2 blocos seguidos da mesma competência e produção obrigatória em sessões de 20 min ou mais.

## 10. Fluxo com Stories

1. Jogador escreve: "I work with computers since two years."
2. NPC responde normalmente.
3. A IA propõe `grammar.for-since`, confiança 0,9; o backend valida contra a taxonomia.
4. O evento é gravado. A próxima sessão traz uma sugestão leve; com mais dois erros, abre-se uma dificuldade.
5. A Academy oferece explicação curta e produção guiada.
6. Dias depois, um exercício ou cena **diferente** exige a estrutura.
7. Sucesso sem ajuda conta como evidência de transferência. A pesquisa mostra que ela não é automática [A04]; por isso é medida, não presumida.

## 11. O que Stories não prova

| Fato | Interpretação |
|---|---|
| Terminou a campanha | Engajamento |
| Consultou a palavra | Contato; candidata a revisão |
| Escolheu a opção certa | Peso de reconhecimento |
| Usou um fato para confrontar alguém | Compreensão forte |
| Escreveu frase correta e pertinente | Produção livre |

## 12. Alternativas rejeitadas

| Alternativa | Motivo |
|---|---|
| Deep Knowledge Tracing | Vence em bases grandes; exige muitos dados [A35]; difícil de explicar |
| Teoria de Resposta ao Item | Exige calibrar itens com muitos respondentes |
| BKT puro | Ficou atrás das outras famílias na comparação [A35]; mais parâmetros a estimar |
| Elo | Boa opção para **dificuldade dos itens** quando houver ~20 usuários ativos |
| Porcentagem única de aprovação | Sem justificativa pedagógica |

**Evolução:** contagem ponderada → Elo para itens → modelo logístico quando os dados justificarem.
