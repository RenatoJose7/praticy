# PRD: Academy

**Responsabilidade:** o que a plataforma de ensino faz. Requisitos numerados em [functional-requirements.md](functional-requirements.md); telas em [academy-ux.md](../design/academy-ux.md).

## 1. Jornadas

1. **Primeiro acesso**: cadastro → objetivo e tempo disponível → nivelamento (em partes) → perfil por competência → primeira sessão.
2. **Dia comum**: abre → vê a sessão pronta → 30 a 60 min → resumo do que mudou.
3. **Retorno após pausa**: sem punição; fila reduzida ao essencial e plano reajustado.
4. **Dúvida**: pergunta ao tutor de qualquer ponto da aula, com o contexto já conhecido.
5. **Vindo de Stories**: "3 coisas apareceram na sua história" viram um bloco opcional da sessão.

## 2. Nivelamento

Testes curtos e só objetivos classificam mal. O desenho usa várias evidências e **mostra a incerteza**.

| Etapa | Formato | Duração | Adaptativo |
|---|---|---|---|
| Autoavaliação por habilidade | Afirmações "consigo..." em português | 3 min | Define ponto de partida |
| Vocabulário e gramática em contexto | Itens objetivos e lacunas | 8 min | Sim |
| Leitura | 2 a 3 textos | 10 min | Por bloco |
| Escuta | 2 a 3 áudios, até duas audições | 10 min | Por bloco |
| Escrita | 2 tarefas (curta e média) | 12 min | Nível da tarefa |
| Fala | Leitura em voz alta e 2 respostas livres | 8 min | Nível da tarefa |

**Na v1 (T-75):** só vocabulário, gramática e leitura, em cerca de 10 minutos. Sem autoavaliação, escuta, escrita nem fala, que aparecem como "ainda não sabemos". Refazer repete as mesmas perguntas.

Regras:

- Pode ser dividido em até 7 dias.
- Resultado por competência: **faixa** (ex.: "B1, provavelmente entre A2+ e B1+") e confiança baixa, média ou alta.
- Adaptação inicial **em blocos** (fácil/médio/difícil), sem Teoria de Resposta ao Item: não há dados para calibrar itens.
- Escrita: IA sugere pela rubrica, em duas passagens; divergência reduz a confiança.
- Fala: confiança **máxima "média"** na primeira versão.
- **Conta sem IA:** escrita e fala ficam "ainda não sabemos", com autoavaliação por lista. O ponto de partida usa leitura, escuta, gramática e vocabulário.
- Autoavaliação nunca eleva o nível sozinha.
- Nas duas primeiras semanas, as aulas refinam a estimativa.
- Novo diagnóstico sugerido a cada 12 semanas (H-04) ou a pedido, com itens diferentes.
- Texto fixo: "Estimativa pedagógica. Não é certificação."

## 3. Sessão diária

O **montador de sessão** é determinístico e explicável:

1. Revisões vencidas (até 30% do tempo).
2. Uma dificuldade persistente, se houver.
3. Conteúdo novo ou continuação da aula.
4. Produção: escrita ou fala, **sempre presente em sessões de 20 min ou mais**.
5. Fechamento: o que ficou forte, o que volta e quando.

| Tempo | Composição típica |
|---|---|
| 10 min | revisão e uma produção curta |
| 30 min | 8 revisão, 12 conteúdo, 8 produção, 2 fechamento |
| 60 min | 12 revisão, 20 conteúdo, 15 leitura ou escuta, 11 produção, 2 fechamento |

"Por que isto?" mostra o motivo de cada bloco.

## 4. Exercícios

| Família | Tipos | Peso como evidência |
|---|---|---|
| Reconhecimento | múltipla escolha, associação, identificar erro | baixo |
| Produção guiada | lacuna aberta, ordenar, ditado, reescrita, formar frase | médio |
| Produção livre | texto, resposta oral, simulação | alto |
| Transferência | tarefa inédita em outro contexto | mais alto |

**Correção em camadas:** normalização (contrações, pontuação) → lista de respostas aceitas → regras por exercício → IA só se necessário → "não tenho certeza". Resposta incerta **não conta como erro**. O aluno pode contestar qualquer correção.

## 5. Writing

Rubrica própria, com critérios separados: tarefa, clareza, organização, gramática, vocabulário, registro.

Cada observação é classificada como:

- **Erro**: a frase está incorreta;
- **Pouco natural**: correta, mas incomum;
- **Alternativa**: sugestão opcional, sem peso.

Fluxo: escrever → **pista** com no máximo 3 prioridades → tentar corrigir → ver a forma → **reescrever** → comparar. Dar a pista antes da resposta vem da pesquisa de feedback oral [A11]; em texto é hipótese. A correção preserva as palavras do aluno (edição mínima) antes de oferecer versão natural.

## 6. Speaking

**Percepção de pares mínimos com várias vozes** (boa evidência em percepção [A40]), shadowing opcional, leitura em voz alta, resposta curta com tempo para pensar, descrição de imagem, resumo oral. **Sem nota de pronúncia** no lançamento. A tela informa o que é medido e o que não é. Detalhes em [speech-technology.md](../research/speech-technology.md).

## 7. Vocabulário

- Unidade: **sentido**, não palavra. *Run (correr)* e *run (administrar)* são itens distintos.
- Item guarda contexto de origem, colocações, áudio, histórico e estado.
- Dois sentidos de cartão: compreender (EN→sentido) e produzir (contexto→EN). São agendados separadamente.
- Preferência por não ensinar juntas palavras do mesmo campo com sentido próximo: há sinal de confusão, mas a evidência é mista [A43].
- Até 10 itens novos por dia, ajustável.
- Agendamento por FSRS (T-06).

## 8. Tutor

- Texto, com contexto automático: aula, exercício, última resposta e 3 a 5 dificuldades relevantes.
- Não recebe o histórico inteiro, nem nome ou e-mail.
- Pode **propor** revisão ou exercício; o sistema decide.
- Indisponível durante avaliações.
- Sem IA: mostra explicações prontas da aula e guarda a pergunta. A tela distingue os motivos ([estados](../design/academy-ux.md)).

## 9. Progressão

Estados por objetivo e critérios em [learning-engine-spec.md](learning-engine-spec.md). O avanço é **recomendado, não trancado**: o aluno pode seguir adiante, e a lacuna continua visível e volta em revisão. Isso responde ao risco de abandono em sistemas de domínio [A27].

**Avaliação de unidade:** itens inéditos, sem tutor, com áudio limitado. Aprova-se **por objetivo**; repetem-se só os que faltam.

## 10. Gamificação

| Elemento | Regra |
|---|---|
| XP | Por esforço concluído, não por acerto nem por tempo parado. Aula 50, história 50, "em outra situação" 20, só na primeira vez (T-55) |
| Nível de experiência | Chama-se **Etapa**, para não confundir com o nível CEFR. Uma a cada 100 XP |
| Sequência | **Semanal**: dias de meta cumpridos; pausa não zera |
| Metas | Escolhidas pelo aluno |
| Histórico | Minutos ativos e objetivos retidos |

Efeito esperado modesto: gamificação sobre motivação intrínseca foi pequena (g=0,257) em uma [meta-análise de 2023](https://link.springer.com/article/10.1007/s11423-023-10337-7) (só resumo). Não encontrei estudo direto sobre sequências.

## 11. Fora do escopo inicial

Turmas, professores, certificados, conteúdo criado por usuários, aplicativo nativo, conversa por voz.
