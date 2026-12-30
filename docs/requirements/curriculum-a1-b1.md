# Currículo detalhado: A1 e B1

**Responsabilidade:** plano por unidade, evidências, ponte A2 e produção paralela. Estrutura e horas em [curriculum-research.md](../research/curriculum-research.md); regras de domínio em [learning-engine-spec.md](learning-engine-spec.md).

**Situação:** especificação para revisão. **Nenhuma aula foi escrita** e nenhum professor revisou este plano.

## 1. O que estas unidades são e o que não são

São 12 unidades de A1 e 18 de B1, com 77 objetivos. **Não são cursos completos.** Com 6 aulas de 25 a 30 min, dão 30 a 36 h em A1 e 45 a 54 h em B1, sem contar revisão. Cambridge estima ~90–100 h até o A1 e ~150–220 h entre A2 e B1. O restante precisa vir de revisão, leitura e escuta extensivas, Stories e prática fora do sistema. A interface deve mostrar a cobertura, nunca "A1 completo".

### Conferência feita em 2026-12-29

| Verificação | Resultado |
|---|---|
| Pré-requisito existe e vem antes | 30 unidades, sem ciclo nem referência perdida |
| Vocabulário-exemplo contra o [CEFR-J 1.5](https://github.com/openlanguageprofiles/olp-en-cefrj) | 180 itens: 6 de A1 constam como A2 (*country, next to, cheap, menu, bill, without*) e 2 de B1 como B2 (*project, salary*). Mantidos porque a tarefa exige; entram com glosa e áudio |
| Gramática contra o CEFR-J Grammar Profile | *going to* (A1-11) consta como A2.2 lá, e como A1 a B2 no Core Inventory. Em A1 entra como **expressão de planos**, sem cobrar contraste com *will* |
| Idem | *present perfect continuous* consta como B2.1 no CEFR-J, B1 a B2 no Core Inventory e B1 no EGP. Em B1-02 o alvo cobrado é o **perfect simples com *for/since***; o contínuo é ampliação |
| Equilíbrio | Speaking e Writing aparecem em mais objetivos que Listening e Reading. Por isso, toda unidade tem recepção obrigatória e cada nível precisa de textos e áudios extras |

Nenhuma dessas listas é brasileira. Elas orientam; não decidem.

## 2. Regras comuns

Valem para todas as unidades; abaixo só aparece o que é específico.

| Item | Regra |
|---|---|
| Aulas | 6: encontrar → notar → praticar → usar → ampliar → tarefa |
| Atividades | ~10 por aula; ao menos 1 recepção, 1 recordação e 1 produção |
| Avaliação de unidade | Itens inéditos, sem tutor nem dicionário; aprova **por objetivo** |
| Revisão | 2, 7, 21 e 60 dias, com exercício diferente a cada vez |
| Retomada | O alvo volta nas unidades de "Volta em", dentro de outra tarefa |
| Instruções | Português em A1; inglês simples com português sob toque em B1 |

### Evidência exigida por objetivo

| Competência | Para "Demonstrado" | Quem corrige |
|---|---|---|
| S | 2 respostas orais, em 2 contextos, com o conteúdo pedido na **transcrição conferida pelo aluno** | Lista de conteúdo; IA se houver; senão autoverificação, que **não** gera evidência forte |
| W | 2 textos em 2 contextos que cumpram o critério escrito no objetivo | Regras e lista; IA com confiança ≥ 0,7; senão "incerto" |
| L | 2 áudios inéditos, até 2 audições, cada um no critério do objetivo | Regra |
| R | 2 textos inéditos, com 1 inferência em B1 | Regra |

Em todos: 1 acerto ao menos 7 dias depois para "Retido" e a tarefa de transferência para "Transferido". **Limite no MVP:** sem IA paga, objetivos S e W de outras pessoas raramente passam de "Em desenvolvimento"; a tela explica isso.

## 3. Ponte A2: pré-requisitos sem curso de A2

O B1 supõe coisas de A2 que o A1 não ensina. Proposta: **10 minimódulos** (um diagnóstico de 5 itens, uma explicação, 8 exercícios, uma produção). Quem passa no diagnóstico pula.

| Objetivo | Conteúdo | Parte de | Exigido em |
|---|---|---|---|
| `a2.past-control` | past simple em perguntas e negativas, irregulares frequentes | A1-10 | B1-01, B1-03 |
| `a2.perfect-intro` | *have been/done* para experiência, sem contraste | A1-10 | B1-01 |
| `a2.future-forms` | *will*, *going to* e presente para agenda | A1-11 | B1-08, B1-12 |
| `a2.obligation` | *have to, should, must* em situações comuns | A1-07 | B1-10 |
| `a2.comparison` | comparativo e superlativo | A1-05 | B1-06 |
| `a2.requests` | *could you/can I* e respostas | A1-06 | B1-05 |
| `a2.connectors` | *because, but, so, when, before, after* | A1-10 | B1-03 |
| `a2.quantity` | *much, many, a few, a little* | A1-05 | B1-09 |
| `a2.listening-gist` | ideia central de áudio de 60 a 90 s em fala clara | A1-12 | entrada do B1 (B1-01) |
| `a2.short-text` | texto conectado de 50 a 60 palavras | A1-12 | entrada do B1 (B1-01) |

A ponte **não é um curso de A2**. Quem termina A1 fica com ~90 h guiadas de A2 a descoberto. O sistema deve dizer: "A2 em construção; você pode fazer a ponte, mas o B1 ainda será difícil". Só entra em B1 sem aviso quem mostrar os 10 objetivos.

## 4. Produção paralela de A1 e B1

### 4.1 Situações-espelho

A mesma situação serve aos dois níveis, com tarefa diferente. Isso reduz custo **sem** abandonar a produção paralela.

| Par | A1 | B1 |
|---|---|---|
| Conhecer pessoas | A1-01 apresentar-se | B1-01 experiências, em um evento |
| Falar de si | A1-02 pessoas e perguntas | B1-02 há quanto tempo |
| Casa | A1-04 onde está | B1-07 relatar um problema |
| Compra e atendimento | A1-05 comprar | B1-09 reclamar |
| Trabalho | A1-07 dizer o que faz | B1-04 explicar função e projeto |
| Cidade e viagem | A1-08 direções | B1-08 imprevisto |
| Passado | A1-10 ontem | B1-03 contar uma história |
| Planos | A1-11 convidar | B1-12 hipóteses |

São **16 das 30 unidades**. As outras 14 (4 de A1 e 10 de B1) não têm espelho e custam o normal: a economia medida no piloto não vale para elas.

| Dá para compartilhar | Não dá |
|---|---|
| Personagens, vozes, imagens, ambientação | Textos, áudios e falas |
| Tipos de exercício, telas, regras de correção | Respostas aceitas e distratores |
| Dicionário, taxonomia, ficha de licença | Explicações, rubricas e avaliações |
| Ferramentas de validação e revisão | Revisão de nível |

### 4.2 Lotes

| Lote | Conteúdo | Para decidir |
|---|---|---|
| 0, na fatia vertical | 1 aula de A1-01 e 1 de B1-02 | O molde serve aos dois níveis? |
| **1, piloto** | Pares Conhecer pessoas e Falar de si: **2 unidades A1 + 2 B1**, mais os 4 minimódulos que B1-01 exige | Custo e qualidade reais |
| 2 e 3, ainda na Fase 3 | Mais 4 unidades de A1 e 4 de B1, com os minimódulos exigidos | Só com o lote 1 aprovado |
| Seguintes | 1 ou 2 pares, ou unidades sem par, dos dois níveis | Medidas do lote anterior |

A ordem respeita os pré-requisitos. O piloto é fechado em si: nenhuma unidade dele depende de algo que esteja fora.

**Material para usar todo dia.** O lote 1 dá só 5 a 6 h de B1. O teste de 8 semanas (4 dias por semana, 30 min) pede ~16 h. Por isso ele começa após o lote 3, com 6 unidades de B1 (15 a 18 h), além de revisão e leitura.

O nível em que não houver aluno ativo **continua em produção**, mas sua publicação fica em "piloto" até alguém usá-lo.

### 4.3 O que medir no piloto

| Medida | Como | Sinal para rever |
|---|---|---|
| Horas por unidade pronta, por etapa | Registro simples por etapa | B1 ou A1 acima de 2× a mediana do lote |
| Economia do par | Horas da 2ª unidade ÷ 1ª | Acima de 0,85: compartilhar não compensa |
| Retrabalho | Itens devolvidos ÷ total | > 25% |
| Divergência entre revisões | Itens com conflito ÷ total | > 15% |
| Erro achado depois de publicado | Relatos aceitos por 100 itens | > 2 |
| Acerto na primeira tentativa | Por item | < 60% ou > 95% |

Os cortes são **hipóteses de gestão** (H-22), não dados de pesquisa.

### 4.4 Revisão e nome do estado

| Estado | Significa | Pode aparecer como |
|---|---|---|
| `draft` | Rascunho | — |
| `ai_reviewed` | Regras + duas passagens independentes de IA; ainda não publicado | — (interno) |
| `pilot` | Publicado, com coleta de relatos | "Piloto: revisado por IA" |
| `human_validated` | Pessoa proficiente conferiu | "Validado" |

Pela C-23 não há revisor. Portanto **nenhuma unidade poderá ser chamada de validada**, e o nível estimado herda essa ressalva. Se houver uma única contratação pontual, a prioridade é: avaliações de B1, B1-05, B1-17 e a lista de respostas aceitas.

## 5. Unidades de A1

### A1-01 · Apresentar-se

**Situação:** Primeiro contato com um colega estrangeiro. **Pré-requisitos:** nenhum.

- `introduce` (S): diz nome, origem e profissão em 3 frases compreensíveis.
- `spell-name` (L/S): entende e soletra um nome e um e-mail.
- `basic-form` (R/W): preenche ficha com 6 dados pessoais.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *be*, pronomes, alfabeto | name, country, job, email, meet, from | vogal extra no fim (*work-i*) | Diálogo de 30 s; ficha | Apresentação gravada; ficha |

**Transferência:** Apresentar **outra** pessoa a partir de um crachá. **Volta em:** A1-02, A1-07. **Áudio:** 2 vozes; alfabeto. **Olhar humano:** fala natural na apresentação.

### A1-02 · Pessoas e família

**Situação:** Mostrar fotos a um amigo. **Pré-requisitos:** `introduce`.

- `describe-people` (S/W): descreve 3 pessoas com relação e uma característica.
- `ask-personal` (S/L): faz e responde 4 perguntas pessoais simples.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| possessivos, *have*, adjetivos | family, brother, wife, friend, old, tall | /h/ e /r/ iniciais | Áudio de álbum de fotos | Legendas para fotos; resposta oral |

**Transferência:** Descrever um personagem de Stories. **Volta em:** A1-03, A1-10. **Áudio:** 2 vozes. **Olhar humano:** adequação de termos familiares.

### A1-03 · Minha rotina

**Situação:** Combinar um horário que sirva aos dois. **Pré-requisitos:** `ask-personal`.

- `routine` (S/W): conta um dia normal em 5 frases com horários.
- `times` (L): identifica 4 de 5 horários em áudio lento.
- `ask-habits` (S): pergunta sobre hábitos com *do/does*.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| present simple, advérbios de frequência, horas | usually, breakfast, work, start, finish, never | -s final | Agenda e áudio de rotina | Texto de 5 frases; perguntas |

**Transferência:** Comparar a própria rotina com a de outra pessoa. **Volta em:** A1-07, A1-09, B1-02. **Áudio:** 2 vozes; horários. **Olhar humano:** -s da 3ª pessoa no áudio.

### A1-04 · Casa e lugares

**Situação:** Achar algo no apartamento de um amigo. **Pré-requisitos:** `ask-personal`.

- `describe-place` (S/W): descreve um cômodo com 5 itens e posição.
- `follow-location` (L/R): localiza 4 de 5 objetos a partir de instruções.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *there is/are*, preposições, plural | kitchen, room, table, door, next to, under | th | Planta com áudio; anúncio de aluguel | Mensagem dizendo onde está algo |

**Transferência:** Explorar uma sala em Stories e achar o objeto. **Volta em:** A1-08, A1-05. **Áudio:** 1 voz. **Olhar humano:** preposições de lugar.

### A1-05 · Comprar

**Situação:** Comprar em uma loja pequena. **Pré-requisitos:** `describe-place`.

- `ask-price` (S/L): pergunta e entende preço, tamanho e cor.
- `choose-item` (S): escolhe e diz um motivo simples (*because* como expressão pronta).
- `read-prices` (R): compara 3 ofertas curtas.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| números, *how much/many*, *this/these* | price, cheap, size, shop, buy, pay | *-teen* e *-ty* | Etiquetas; diálogo de loja | Simulação por texto; pedido oral |

**Transferência:** Comprar por mensagem em vez de no balcão. **Volta em:** A1-06, B1-09. **Áudio:** 2 vozes; números. **Olhar humano:** preços ditos com naturalidade.

### A1-06 · Comer fora

**Situação:** Pedir em um café. **Pré-requisitos:** `ask-price`.

- `order-food` (S): faz um pedido completo e responde a 2 perguntas.
- `read-menu` (R): encontra 4 informações em um cardápio.
- `state-restriction` (S/W): informa uma restrição alimentar.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *would like*, *some/any*, contáveis | menu, order, water, bill, without, drink | formas fracas (*a cup of*) | Cardápio; atendente em áudio | Pedido oral; nota com restrição |

**Transferência:** Situação de Stories: pedido que veio errado. **Volta em:** A1-11, B1-09. **Áudio:** 2 vozes; ruído leve. **Olhar humano:** registro educado.

### A1-07 · Trabalho e estudo

**Situação:** Explicar o que faz e o que sabe fazer. **Pré-requisitos:** `routine`, `introduce`.

- `say-job` (S/W): explica o que faz em 4 frases.
- `say-ability` (S): diz 3 coisas que sabe e 1 que não sabe fazer.
- `job-note` (R): acerta 3 de 4 perguntas sobre um recado de trabalho.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *can/can’t*, present simple | office, meeting, computer, team, help, learn | *can* × *can’t* | Recado; perfil profissional curto | Mini perfil escrito; resposta oral |

**Transferência:** Responder a um recrutador por mensagem. **Volta em:** A1-09, B1-04, B1-17. **Áudio:** 1 voz. **Olhar humano:** contraste *can/can’t* no áudio.

### A1-08 · Mover-se na cidade

**Situação:** Chegar a um endereço. **Pré-requisitos:** `follow-location`.

- `follow-directions` (L/R): segue instrução de 4 passos em um mapa.
- `give-directions` (S/W): explica um caminho de 3 passos.
- `ask-repeat` (S): pede repetição e confirma o que entendeu.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| imperativo, preposições de movimento | station, street, left, right, ticket, bus | acento de palavra | Mapa com áudio; placa | Mensagem com o caminho |

**Transferência:** Mapa de Stories, com rota bloqueada. **Volta em:** A1-12, B1-08. **Áudio:** 2 vozes. **Olhar humano:** instruções idiomáticas.

### A1-09 · Agora

**Situação:** Avisar o que está acontecendo. **Pré-requisitos:** `routine`, `say-ability`.

- `say-now` (S/W): descreve 4 ações em andamento.
- `now-vs-usually` (W): escolhe entre hábito e agora em 4 de 5 frases próprias.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| present continuous × simple | wait, moment, busy, right now, today, call | -ing | Chamada curta com barulho | Mensagem de "estou atrasado" |

**Transferência:** Descrever cena ilustrada nova. **Volta em:** A1-11, B1-03. **Áudio:** 2 vozes; ambiente. **Olhar humano:** contraste entre tempos.

### A1-10 · Ontem

**Situação:** Contar o fim de semana. **Pré-requisitos:** `routine`, `describe-people`.

- `past-events` (S/W): conta 5 fatos em ordem, com 3 verbos irregulares.
- `ask-past` (S): faz 3 perguntas com *did*.
- `understand-past` (L/R): ordena 4 de 5 acontecimentos.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| past simple, *was/were* | yesterday, weekend, went, ago, then, movie | -ed (/t/, /d/, /ɪd/) | Relato em áudio; mensagem | Relato escrito e oral |

**Transferência:** Contar o que ocorreu em uma cena de Stories. **Volta em:** A1-12, B1-01, B1-03. **Áudio:** 2 vozes. **Olhar humano:** -ed no áudio sintético.

### A1-11 · Planos

**Situação:** Convidar e combinar. **Pré-requisitos:** `times`, `order-food`, `say-now`.

- `state-plans` (S/W): fala de 3 planos com quando e com quem.
- `invite` (S/W): convida, aceita e recusa com um motivo curto.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *going to*, *let’s*, *want to* | tomorrow, plan, visit, together, maybe, sorry | ritmo da frase | Troca de mensagens; recado de voz | Convite e recusa |

**Transferência:** Remarcar após imprevisto. **Volta em:** A1-12, B1-12. **Áudio:** 2 vozes. **Olhar humano:** recusa educada.

### A1-12 · Integração: um dia com visitante

**Situação:** Receber alguém por um dia. **Pré-requisitos:** `past-events`, `state-plans`, `give-directions`, `order-food`.

- `host-visitor` (S/W/L/R): resolve 4 de 5 etapas: horário, caminho, pedido, relato, plano.
- `repair` (S): usa 2 estratégias quando não entende.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| revisão | guest, welcome, problem, repeat, together, thank you | revisão | Mensagens e áudio encadeados | Plano do dia; relato final |

**Transferência:** É a própria tarefa. **Volta em:** ponte A2. **Áudio:** 2 vozes. **Olhar humano:** tarefa inteira.

## 6. Unidades de B1

### B1-01 · Experiências

**Situação:** Conhecer alguém em um evento. **Pré-requisitos:** `a2.past-control`, `a2.perfect-intro`, `a2.listening-gist`, `a2.short-text`.

- `experiences` (S/W): conta 3 experiências e detalha 1 com data.
- `experience-vs-past` (W): usa o tempo adequado em 4 de 5 frases próprias.
- `ask-followup` (S): faz 3 perguntas de continuação.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| present perfect × past simple | experience, ever, already, abroad, moved, try | *have* fraco | Conversa de 90 s; perfil | Texto de 80 palavras; resposta oral |

**Transferência:** Entrevistar personagem e resumir a trajetória. **Volta em:** B1-02, B1-17. **Áudio:** 2 vozes. **Olhar humano:** escolha de tempo.

### B1-02 · Há quanto tempo

**Situação:** Explicar sua trajetória no trabalho. **Pré-requisitos:** `experiences`.

- `duration-to-present` (S/W): diz há quanto tempo e desde quando em 3 situações, com *for/since* certo em 3 de 4 usos.
- `duration-listen` (L): extrai 4 de 5 durações e datas.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| present perfect + *for/since*; continuous como ampliação | since, for, recently, project, career, still | *been* fraco | Podcast curto; biografia | Parágrafo; resposta de 45 s |

**Transferência:** Usar duração em conversa que não a pede (Stories). **Volta em:** B1-04, B1-17. **Áudio:** 1 voz. **Olhar humano:** aceitação de respostas alternativas.

### B1-03 · Contar uma história

**Situação:** Algo estranho que aconteceu. **Pré-requisitos:** `a2.past-control`, `a2.connectors`, `experience-vs-past`.

- `narrate` (S/W): narra com contexto, problema e desfecho em 100 a 120 palavras.
- `follow-story` (L/R): reconstrói a ordem e infere 1 motivo.
- `link-events` (W): usa 4 conectores de tempo e causa.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| past continuous × simple, conectores | suddenly, while, realize, happen, noise, finally | junção de palavras | Relato de 2 min; conto graduado | História escrita, depois oral sem ler |

**Transferência:** Recontar uma cena pelo ponto de vista de outro. **Volta em:** B1-07, B1-14. **Áudio:** 2 vozes; efeitos. **Olhar humano:** coesão da narrativa.

### B1-04 · Descrever função e projeto

**Situação:** Explicar o trabalho a quem não é da área. **Pré-requisitos:** `duration-to-present`.

- `explain-role` (S/W): explica função e 2 responsabilidades sem jargão.
- `describe-project` (S/W): apresenta objetivo, etapa e próximo passo.
- `project-reading` (R): resume uma página de projeto em 3 frases.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| relativas simples (*who/that*), present × continuous | responsible for, deadline, task, customer, develop, manage | acento em palavras longas | Página de projeto; fala de 90 s | Resumo; explicação de 60 s |

**Transferência:** Explicar o projeto de **outra** pessoa. **Volta em:** B1-15, B1-18. **Áudio:** 1 voz. **Olhar humano:** termos profissionais.

### B1-05 · E-mails claros

**Situação:** Pedir algo por e-mail. **Pré-requisitos:** `a2.requests`, `explain-role`.

- `request-email` (W): escreve pedido com motivo e prazo, tom adequado.
- `read-email` (R): identifica pedido, prazo e tom em 3 de 4 e-mails.
- `register-choice` (W): adapta a mesma mensagem a chefe e a colega.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| pedidos indiretos (*could you, would it be possible*) | attach, reply, request, available, regards, urgent | — | 4 e-mails reais adaptados | 2 e-mails; reescrita |

**Transferência:** Responder a e-mail ambíguo pedindo esclarecimento. **Volta em:** B1-07, B1-09. **Áudio:** opcional. **Olhar humano:** tom e registro (**prioridade humana**).

### B1-06 · Reuniões: opinar e discordar

**Situação:** Escolher entre duas propostas. **Pré-requisitos:** `describe-project`, `a2.comparison`.

- `give-opinion` (S): dá opinião com 2 razões em 45 s.
- `disagree-politely` (S/W): discorda reconhecendo o ponto do outro.
- `follow-discussion` (L): associa 4 de 5 opiniões a quem as defende, em áudio de 2 min.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *I think/agree*, comparativos, *because/so* | agree, opinion, suggest, advantage, point, prefer | entonação de discordância | Reunião em áudio | Resposta oral; comentário escrito |

**Transferência:** Opinar sobre dilema de Stories. **Volta em:** B1-11, B1-18. **Áudio:** 3 vozes. **Olhar humano:** cortesia ao discordar.

### B1-07 · Relatar problema e solução

**Situação:** Algo falhou e é preciso avisar. **Pré-requisitos:** `narrate`, `request-email`.

- `report-problem` (S/W): relata o que houve, impacto e ação em até 100 palavras.
- `ask-details` (S/W): faz 4 perguntas para esclarecer.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| past simple × perfect para resultado; *should* | fix, error, cause, solve, damage, check | grupos consonantais | Chamado de suporte; ligação | Relato escrito; aviso oral |

**Transferência:** Relatar problema doméstico em vez de técnico. **Volta em:** B1-09, B1-16. **Áudio:** 2 vozes. **Olhar humano:** clareza do relato.

### B1-08 · Viagem com imprevisto

**Situação:** Voo cancelado. **Pré-requisitos:** `ask-details`, `a2.future-forms`.

- `handle-disruption` (S/L): explica o caso, pede opções e escolhe.
- `understand-announcement` (L): extrai 3 dados de aviso com ruído.
- `travel-info` (R): compara 2 alternativas e acerta 4 de 5 dados.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *will* para decisão, *might* | flight, cancel, delay, luggage, insurance, instead | formas fracas em avisos | Aviso; condições de bilhete | Simulação; mensagem a quem espera |

**Transferência:** Situação de Stories: passaporte. **Volta em:** B1-09, B1-12. **Áudio:** 2 vozes; ruído. **Olhar humano:** aviso autêntico.

### B1-09 · Serviços e reclamação

**Situação:** Pedir reembolso. **Pré-requisitos:** `request-email`, `report-problem`, `a2.quantity`.

- `complain` (S/W): reclama com 2 fatos, 1 pedido e tom firme sem ofensa.
- `negotiate-solution` (S): responde a 2 ofertas, aceitando, recusando ou propondo alternativa com motivo.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *too/enough*, present perfect, pedidos | refund, receipt, complain, broken, replace, service | ênfase | Política de troca; atendimento | Reclamação escrita; diálogo |

**Transferência:** Reclamar em outro canal e serviço. **Volta em:** B1-14. **Áudio:** 2 vozes. **Olhar humano:** tom firme sem grosseria.

### B1-10 · Saúde e recomendações

**Situação:** Consulta e conselhos. **Pré-requisitos:** `duration-to-present`, `a2.obligation`.

- `describe-symptoms` (S/W): descreve 3 sintomas, duração e intensidade.
- `give-advice` (S/W): dá 3 conselhos com graus diferentes.
- `follow-instructions` (L/R): segue orientação de uso em 4 de 5 itens.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *should, had better, have to, must* | symptom, pain, fever, medicine, rest, avoid | *should/could* fracos | Bula simplificada; consulta | Relato; conselho por mensagem |

**Transferência:** Aconselhar sobre estudo ou trabalho. **Volta em:** B1-16. **Áudio:** 2 vozes. **Olhar humano:** segurança: não dar orientação médica real.

### B1-11 · Causas e consequências

**Situação:** Por que algo mudou na cidade. **Pré-requisitos:** `give-opinion`, `link-events`.

- `explain-cause` (W/S): explica 2 causas e 2 efeitos em 100 palavras.
- `identify-cause` (R/L): classifica 6 de 8 frases como causa, efeito ou opinião.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *because of, so, as a result, although* | reason, effect, increase, reduce, traffic, therefore | agrupamento de sentido | Artigo de 300 palavras; entrevista | Parágrafo; explicação oral |

**Transferência:** Explicar causa de fato em Stories. **Volta em:** B1-13, B1-18. **Áudio:** 1 voz. **Olhar humano:** conectores naturais.

### B1-12 · Hipóteses

**Situação:** E se eu mudasse de cidade?. **Pré-requisitos:** `a2.future-forms`, `give-advice`.

- `real-conditions` (S/W): expõe 3 condições reais e consequências.
- `imagine` (S/W): fala de 3 situações hipotéticas.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| first e second conditional | if, unless, chance, would, decision, imagine | contrações (*I’d, we’ll*) | Fórum; conversa | Resposta em fórum; fala de 60 s |

**Transferência:** Decidir em Stories e justificar por escrito. **Volta em:** B1-18. **Áudio:** 2 vozes. **Olhar humano:** naturalidade das hipóteses.

### B1-13 · Notícias e voz passiva

**Situação:** Comentar uma notícia. **Pré-requisitos:** `explain-cause`.

- `summarize-news` (S/W): resume quem, o quê, quando e efeito em 60 palavras.
- `passive-meaning` (R): diz quem fez ou se não é informado em 4 de 5 casos.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| passiva no presente e no passado | report, police, build, destroy, according to, event | acento em nomes e verbos (*record*) | 2 notícias próprias; boletim | Resumo; comentário |

**Transferência:** Contar a notícia a quem não a leu. **Volta em:** B1-14, B1-15. **Áudio:** 1 voz. **Olhar humano:** textos próprios, sem copiar jornal.

### B1-14 · Discurso indireto

**Situação:** Repassar um recado. **Pré-requisitos:** `summarize-news`, `narrate`.

- `report-speech` (S/W): relata 4 falas sem mudar o sentido.
- `compare-versions` (R/L): aponta 2 diferenças entre versões.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| *say/tell*, mudança de tempo, *ask if* | tell, promise, deny, mention, message, exactly | pausa e citação | Duas versões de um fato | Recado; relato oral |

**Transferência:** Confrontar versões em Stories. **Volta em:** B1-18. **Áudio:** 3 vozes. **Olhar humano:** mudança de tempo opcional.

### B1-15 · Explicar como algo funciona

**Situação:** Mostrar um aplicativo a um familiar. **Pré-requisitos:** `describe-project`, `passive-meaning`.

- `explain-process` (S/W): explica 5 etapas com início, sequência e resultado.
- `define-term` (S/W): define 3 termos com palavras simples.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| relativas, passiva de processo, *used for* | device, screen, connect, allow, useful, step | palavras de tecnologia | Vídeo-roteiro; página de ajuda | Explicação de 90 s; FAQ |

**Transferência:** Explicar objeto não tecnológico. **Volta em:** B1-16. **Áudio:** 1 voz. **Olhar humano:** definições corretas.

### B1-16 · Tutorial e instruções

**Situação:** Escrever um passo a passo. **Pré-requisitos:** `explain-process`, `give-advice`.

- `write-instructions` (W): escreve 6 passos que outra pessoa consegue seguir.
- `follow-tutorial` (L/R): completa 5 de 6 passos.
- `warn` (W/S): inclui 2 avisos com motivo.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| imperativo, *before/after -ing*, *make sure* | install, click, careful, switch, otherwise, instructions | frases em lista | Tutorial em áudio; manual curto | Tutorial próprio |

**Transferência:** Corrigir tutorial que não funciona. **Volta em:** B1-18. **Áudio:** 1 voz. **Olhar humano:** teste por leitor humano.

### B1-17 · Entrevista

**Situação:** Entrevista de emprego. **Pré-requisitos:** `duration-to-present`, `narrate`, `explain-role`.

- `interview-answers` (S): responde 4 perguntas com situação, ação e resultado.
- `ask-interviewer` (S/W): faz 3 perguntas pertinentes.
- `job-ad` (R): associa 4 requisitos à própria experiência.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| revisão de tempos do passado e perfect | strength, skill, apply, salary, challenge, achieve | clareza e pausas | Anúncio; entrevista modelo | Respostas gravadas; carta curta |

**Transferência:** Situação de Stories: entrevista com outra vaga. **Volta em:** B1-18. **Áudio:** 2 vozes. **Olhar humano:** adequação profissional (**prioridade humana**).

### B1-18 · Síntese: defender uma proposta

**Situação:** Convencer um grupo. **Pré-requisitos:** `disagree-politely`, `explain-cause`, `imagine`, `explain-process`.

- `present-proposal` (S/W): apresenta problema, proposta, 2 razões e plano em 2 min.
- `answer-objections` (S/W): responde a 2 objeções sem repetir o texto.
- `proposal-doc` (W): escreve 150 a 180 palavras com seções.

| Língua | Léxico-exemplo | Som | Recepção | Produção |
|---|---|---|---|---|
| revisão integrada | proposal, benefit, cost, support, solution, convince | ênfase e pausas | Proposta modelo; perguntas | Documento e fala |

**Transferência:** É a própria tarefa, com tema novo. **Volta em:** revisão de 60 dias. **Áudio:** 2 vozes. **Olhar humano:** tarefa inteira.
