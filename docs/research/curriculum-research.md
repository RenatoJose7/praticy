# Pesquisa e proposta curricular

**Responsabilidade:** estrutura do currículo, visão de A1 e B1, expansão e volume. O **detalhe por unidade** está em [curriculum-a1-b1.md](../requirements/curriculum-a1-b1.md).

## 1. Ordem de grandeza

Horas guiadas **acumuladas** publicadas por Cambridge [I03, via busca]: A1 ~90–100, A2 ~180–200, B1 ~350–400, B2 ~500–600, C1 ~700–800, C2 ~1.000–1.200. A página ressalva que há grande variação.

| Trecho | Horas incrementais | A 30 min/dia | A 60 min/dia |
|---|---|---|---|
| Zero → A1 | ~90–100 | 6–7 meses | ~3 meses |
| A2 → B1 | ~150–220 | 10–15 meses | 5–7 meses |

Consequências:

- O sistema pode levar **mais de um ano** para conduzir alguém por um nível. Não prometer prazos curtos.
- As 18 unidades de B1 dão 45 a 54 h de aula. B1 completo exige ~150 a 220 h; o resto vem de revisão, leitura, escuta, Stories e prática externa. **O sistema não será um curso completo de B1 com este plano.**
- Conteúdo é o **maior custo do projeto**, acima do software.

## 2. Estrutura

`Nível → Módulo → Unidade → Aula → Atividade`

Cada **unidade** contém:

- 1 situação comunicativa e 1 tarefa final;
- 2 a 4 objetivos mensuráveis ("consegue... em... com..."), cada um ligado a competências;
- 20 a 35 itens lexicais, incluindo colocações e expressões;
- 1 ou 2 focos gramaticais **a serviço da tarefa**;
- 1 foco de pronúncia relevante para brasileiros;
- 6 aulas, avaliação de unidade e pontos de retenção (7 e 30 dias).

Pré-requisitos ligam **objetivos**, não unidades. Isso permite pular o que já foi demonstrado.

### Exemplo de objetivo

```yaml
id: obj.b1.duration-to-present
can_do: "Explica há quanto tempo faz algo e quando começou, em conversa de trabalho."
skills: [speaking, writing]
targets: [grammar.present-perfect, grammar.for-since]
prerequisites: [obj.b1.experiences]
evidence_required: { strong: 2, distinct_contexts: 2, delayed: 1 }
common_l1_error: "I work here since two years."
```

## 3. A1: proposta de 12 unidades

| # | Situação | Foco linguístico | Pronúncia |
|---|---|---|---|
| 1 | Apresentar-se | be, pronomes, alfabeto | vogal extra após consoante final |
| 2 | Pessoas e família | possessivos, have | /h/ e /r/ iniciais |
| 3 | Minha rotina | present simple, horários | -s final |
| 4 | Casa e lugares | there is/are, preposições | th |
| 5 | Comprar | números, preços, how much | -teen e -ty |
| 6 | Comer fora | would like, some/any | formas fracas |
| 7 | Trabalho e estudo | can, vocabulário profissional básico | can / can't |
| 8 | Mover-se na cidade | imperativos, direções | acento de palavra |
| 9 | Agora | present continuous | -ing |
| 10 | Ontem | past simple, was/were | -ed |
| 11 | Planos | going to, convites | ritmo |
| 12 | Integração | tarefa: um dia com um visitante | revisão |

## 4. B1: proposta de 18 unidades

| Módulo | Unidades |
|---|---|
| Vida e experiência | 1. Experiências (present perfect × past) · 2. Há quanto tempo (for/since) · 3. Contar uma história (past continuous, conectores) |
| Trabalho | 4. Descrever função e projeto · 5. E-mails claros (registro) · 6. Reuniões: opinar e discordar · 7. Relatar problema e solução |
| Mundo prático | 8. Viagem com imprevisto · 9. Serviços e reclamação · 10. Saúde e recomendações (modais) |
| Ideias | 11. Causas e consequências · 12. Hipóteses (first/second conditional) · 13. Notícias e voz passiva · 14. Discurso indireto |
| Tecnologia | 15. Explicar como algo funciona · 16. Tutorial e instruções · 17. Entrevista |
| Síntese | 18. Projeto: apresentar e defender uma proposta |

As duas listas são **propostas**, não currículo validado. Gramática e vocabulário-exemplo já foram conferidos contra o CEFR-J, com exceções explicadas no [detalhamento](../requirements/curriculum-a1-b1.md).

## 5. Produção de A1 e B1

Estimativa: 30 unidades × 6 aulas × ~10 atividades ≈ **1.800 atividades**, mais áudio, textos e avaliações.

**Vigente (C-03): A1 e B1 em produção paralela.** O modo de fazer isso com menos custo (situações-espelho, lotes de pares, medidas) está no [detalhamento, seção 4](../requirements/curriculum-a1-b1.md).

**Proposta alternativa (P-02): B1 primeiro.** Não aprovada; não se aplica até você decidir.

| | A. Paralelo (vigente) | B. B1 primeiro (proposta) |
|---|---|---|
| Quem ganha antes | Você **e** um familiar iniciante | Só você |
| Unidades até o piloto útil | 4 (2 + 2), mais 4 minimódulos | 3 de B1, mais 4 minimódulos |
| Unidades até B1 inteiro publicado | 30, se alternar sempre | 18 |
| Reaproveitamento | Personagens, vozes, imagens, moldes | Perde-se parte ao fazer A1 depois |
| Testa o molde | Nos dois extremos, cedo | Só em B1 |
| Risco principal | Dispersar esforço e atrasar os dois | A1 nunca sair; molde servir mal a iniciante |
| Risco comum | Sem revisor humano; A2 a descoberto | Igual |
| Quando faz sentido | Há iniciante para testar, ou A1 é objetivo próprio | Você é o único usuário por muito tempo |

**Minha recomendação técnica mudou:** manter o paralelo até o fim do **piloto 2 + 2** e decidir com horas medidas. Antes disso, qualquer economia prometida é palpite.

## 6. Expansão

A2 vem antes de B2: sem ele, um aluno de A1 cai num vazio até B1. A [ponte de 10 minimódulos](../requirements/curriculum-a1-b1.md) reduz o vazio, mas não substitui A2. Ordem: **A2 → B2 → C1 → C2**. C2 depende muito de textos autênticos e avaliação humana; a viabilidade será reavaliada depois de B2. Todo nível incompleto aparece como "em construção", com unidades disponíveis e faltantes.

## 7. Referências lexicais e gramaticais

- [CEFR-J Vocabulary Profile 1.5](https://github.com/openlanguageprofiles/olp-en-cefrj): **7.799 entradas** contadas no arquivo (A1 1.164, A2 1.411, B1 2.446, B2 2.778). Uso comercial gratuito com citação.
- CEFR-J Grammar Profile: mesma licença; tradução parcial do japonês.
- Octanove C1/C2: CC BY-SA 4.0. Manter separado (compartilhamento obrigatório).
- Limitação: o CEFR-J foi feito para o contexto japonês. É guia, não verdade para brasileiros.

## 8. Dificuldades típicas de brasileiros

Prioridade inicial de pronúncia: epêntese (*work-i*), consoantes finais e nasais, com respaldo em estudos brasileiros ([exemplo](https://www.scielo.br/j/delta/a/jymFYFqvVkGy3mFj5FNKC8v/), só resumo). Contrastes vocálicos (*ship/sheep*) entram como hipótese pedagógica comum, sem fonte confirmada aqui.

## 9. Trilhas profissionais

Complementam o currículo e reutilizam seus objetivos.

| Trilha | Início | Primeiros módulos |
|---|---|---|
| Comunicação profissional | B1 | reuniões, e-mails, status, discordância |
| Desenvolvimento de software | B1 | pull requests, bugs, daily, documentação |
| TI | B1 | suporte, incidentes, procedimentos |
| Segurança cibernética | B1+ | alertas, relatório de incidente, risco |
| Entrevistas | B1 | trajetória, situações, perguntas técnicas |
| Negócios | B2 | negociação, proposta, apresentação |
