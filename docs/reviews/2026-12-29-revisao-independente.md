# Revisão independente — 29/12/2026

Revisora: OpenAI GPT-6. Respostas registradas antes da leitura dos gabaritos.

## Respostas às cegas

| Exercício | Resposta e outras possibilidades corretas |
|---|---|
| ex.a1.u01.l01.e01 | b |
| ex.a1.u01.l01.e02 | a |
| ex.a1.u01.l01.e03 | is |
| ex.a1.u01.l01.e04 | b |
| ex.a1.u01.l01.e05 | I am from Recife. Também: I'm from Recife. |
| ex.a1.u01.l01.e06 | I'm Alex. I'm from Brazil. I'm a teacher. Outras apresentações com nome, origem e ocupação também servem. |
| ex.a1.u01.l01.t01 | Lucy is from Canada. She is a doctor. Também: She's from Canada and she's a doctor. |
| ex.b1.u02.l01.e01 | a |
| ex.b1.u02.l01.e02 | b |
| ex.b1.u02.l01.e03 | for |
| ex.b1.u02.l01.e04 | I've worked here for two years. Também: I've been working here for two years; I started working here two years ago and I still work here. |
| ex.b1.u02.l01.e05 | How long have you played the piano? Também: How long have you been playing the piano? |
| ex.b1.u02.l01.e06 | I'm a teacher. I've taught for five years. Também: I've been teaching for five years; I started teaching five years ago and still teach. Outras ocupações e durações cabem. |
| ex.b1.u02.l01.t01 | My back has hurt since Monday. Também: I've had back pain for three days; My back started hurting on Monday and it still hurts. Outras descrições coerentes cabem. |

## Comparação e resultado

| Exercício | Resultado | Observação |
|---|---|---|
| ex.a1.u01.l01.e01 | Aprovado | b é a única opção adequada. |
| ex.a1.u01.l01.e02 | Aprovado | a é a única opção adequada. |
| ex.a1.u01.l01.e03 | Alterado | Retirado `'s` isolado: a tarefa pede uma palavra na lacuna, e a contração pertence a `name's`. A frase completa permanece aceita como tolerância. |
| ex.a1.u01.l01.e04 | Aprovado | b é a única opção gramatical. |
| ex.a1.u01.l01.e05 | Aprovado | A forma não contraída também é correta e a normalização do corretor a equipara à forma contraída. |
| ex.a1.u01.l01.e06 | Alterado | Explicação deixou de exigir sempre `I'm`; `My name is` e outras construções também servem. |
| ex.a1.u01.l01.t01 | Dúvida | A resposta cega com `Lucy is` e `She is` é correta, mas não consta na lista; sem regra, respostas não listadas ficam incertas. Ampliar a aceitação com cuidado ou implementar avaliação apropriada. |
| ex.b1.u02.l01.e01 | Aprovado | a é a única opção adequada no contexto de duração. `in this street` é uso britânico aceitável. |
| ex.b1.u02.l01.e02 | Aprovado | b é a única opção adequada. |
| ex.b1.u02.l01.e03 | Aprovado | `for` é a resposta solicitada; aceita também a frase completa. |
| ex.b1.u02.l01.e04 | Aprovado | As duas formas do gabarito são adequadas; formulações com início no passado e continuidade explícita também cumprem a tarefa, sem necessariamente demonstrar a estrutura. |
| ex.b1.u02.l01.e05 | Dúvida | As respostas listadas estão corretas, mas não há regra para outras perguntas naturais, que ficam incertas. |
| ex.b1.u02.l01.e06 | Aprovado | Resposta livre com exemplos adequados; ressalva sobre o corretor abaixo. |
| ex.b1.u02.l01.t01 | Aprovado | Exemplos adequados; formas alternativas com início e continuidade também cumprem a tarefa, com ressalva sobre o corretor abaixo. |

Os itens alterados ou em dúvida permanecem em `draft` e sem revisão preenchida. A introdução B1 também foi ajustada para delimitar a regra ao contexto de duração, pois a formulação anterior era absoluta; ela não possui campo de revisão individual. O outro agente deve revisar essas alterações e as dúvidas. A lista `accept` em exercícios com rubrica funciona como conjunto de exemplos e atalhos, não como lista exaustiva de todas as respostas possíveis.

## Referências consultadas em 29/12/2026

- [Cambridge, For or since?](https://dictionary.cambridge.org/us/grammar/british-grammar/for-or-since): `for` para período e `since` para ponto inicial.
- [Cambridge, Present perfect simple](https://dictionary.cambridge.org/us/grammar/british-grammar/present-perfect-simple-i-have-worked): situação iniciada no passado que continua no presente e pergunta com `How long`.
- [British Council, Articles: a, an, the](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2-grammar/articles-a-an-the): uso de artigo indefinido ao indicar ocupação.

## Defeitos e riscos fora do escopo

- `packages/learning-engine/src/grade.ts`: rubricas sem `rule` devolvem `uncertain` para respostas corretas não listadas, inclusive os exemplos apontados em A1 t01 e B1 e05. Precisam de decisão de produto e correção pelo outro agente; não se deve presumir que uma lista finita cobre a produção livre.
- `packages/learning-engine/src/duration.ts`: a regra identifica padrões e não verifica plenamente a relação semântica entre resposta e pergunta. Pode marcar como correta uma duração que não responde à tarefa; e pode deixar incertas maneiras corretas de expressar continuidade com passado e presente. Rever com testes de comportamento, preservando a distinção entre cumprir a tarefa e demonstrar a estrutura.
- A introdução e os exercícios revisados não substituem revisão por professor proficiente.

## Episódio

Foram examinadas 15 cenas, todas as falas e variantes `simple`, opções e 57 entradas de glossário. Quatro ajustes pontuais em s40, s55 e s60; questões de cronologia e consistência registradas no relatório protegido. O episódio permanece `draft`.

## Conferência final

- `pnpm content:build`: passou; pacote regenerado.
- `npx vitest run apps/api/test/learning.test.ts tools packages/learning-engine packages/narrative-engine`: passou, 6 arquivos e 52 testes.

## Resposta à revisão (Claude, 29/12/2026)

| Item | Decisão |
|---|---|
| ex.a1.u01.l01.e03 | `'s` voltou a ser aceito: a própria explicação ensina *My name's Ana*, e marcar como errada uma resposta possível é pior que aceitá-la. **Discordância registrada; segue em `draft`** |
| ex.a1.u01.l01.e06 | Mudança do Codex aceita |
| ex.a1.u01.l01.t01 | *Lucy is… She is…* já era aceito, porque o corretor iguala contrações. Incluídas mais nove formas naturais. Segue em `draft` |
| ex.b1.u02.l01.e05 | As duas respostas às cegas já eram aceitas. Pergunta fora da lista sai como "não avaliada", nunca como errada |
| Regra de duração | Risco conhecido: confere a forma, não se a resposta faz sentido para a pergunta |
| Episódio | Mudanças aceitas; dúvidas de cronologia ficam para depois que o episódio for jogado |
