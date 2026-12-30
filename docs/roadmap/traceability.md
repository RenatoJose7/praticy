# Rastreabilidade

**Responsabilidade:** ligar cada parte do pedido original ao documento, ao critério e à lacuna; e registrar as inconsistências corrigidas. **Revisão:** 2026-12-29.

**Situação:** ● atendido na Fase 0 · ◐ atendido, com parte que só uso ou implementação resolve · ○ falta algo que ainda cabe na Fase 0 ou depende de você.

## 1. Pedido original → documento

| § | Pedido | Documento | Sit. | Lacuna |
|---|---|---|---|---|
| 2 | Nada implementado | Todos | ● | — |
| 4 | Duas aplicações, um núcleo | [sistema](../architecture/system-architecture.md) | ● | — |
| 5 | Pesquisa pedagógica com fontes | [pedagogia](../research/pedagogical-research.md), [fontes](../research/academic-sources.md) | ◐ | 20 estudos com texto completo; outros só resumo, por bloqueio ou paywall |
| 5 | Benchmark | [concorrentes](../research/educational-benchmark.md) | ○ | Sem experiência direta: exige você criar contas |
| 6.2–6.3 | Método híbrido, seis dimensões | [PRD](../requirements/academy-prd.md), [motor](../requirements/learning-engine-spec.md) | ◐ | Pesos são hipótese |
| 6.4 | Nivelamento das quatro competências | PRD, seção 2 | ◐ | Itens não escritos; sem calibração |
| 6.5 | Currículo por objetivos; A1 e B1 em paralelo | [detalhado](../requirements/curriculum-a1-b1.md) | ◐ | Sem professor; aulas não escritas |
| 6.6–6.8 | Sessões, idioma de apoio, exercícios | PRD, seções 3 e 4 | ● | — |
| 6.9 | Speaking sem pontuação inventada | [fala](../research/speech-technology.md) | ◐ | Qualidade do reconhecimento com brasileiros não medida |
| 6.10 | Writing com rubrica | PRD, seção 5 | ◐ | Viés da IA não medido |
| 6.11 | Vocabulário e FSRS | PRD, seção 7; motor, seção 8 | ● | — |
| 6.12 | Tutor com contexto seletivo | [AI Gateway](../architecture/ai-gateway.md), seção 5 | ◐ | Qualidade não medida |
| 6.13 | Domínio e avaliações | Motor, seções 4 a 6 | ◐ | Limiares são hipótese |
| 6.14, 6.16 | Gamificação, interface | PRD, [UX](../design/academy-ux.md), [design system](../design/design-system.md) | ● | — |
| 6.15 | Trilhas profissionais | [estrutura curricular](../research/curriculum-research.md), seção 9 | ◐ | Só esboço; detalhar na Fase 7 |
| 7.1–7.5 | Gêneros, 2D, linear, consequência, sem combate | [GDD](../requirements/stories-gdd.md) | ● | — |
| 7.6 | Origem legal das histórias | [licenças](../research/licensing-research.md) | ◐ | Obra é escolhida e verificada no trabalho lacrado |
| 7.7 | Proteção contra spoilers | [validação narrativa](../testing/narrative-validation.md) | ◐ | Repositório público, por C-20 |
| 7.8 | Motor e formatos | [motor](../architecture/narrative-engine.md), [formatos](../research/narrative-systems.md) | ◐ | H-08 exige escrever uma cena |
| 7.9 | NPC híbrido | GDD, motor, [segurança de IA](../security/ai-security.md) | ◐ | Taxas não medidas |
| 7.10 | Dificuldade sem perder fatos | GDD, seção 6 | ● | — |
| 7.11 | Dicionário contextual | [dicionário](../research/dictionary-research.md) | ◐ | H-07 |
| 7.12 | Três modos de correção | GDD, [UX](../design/stories-ux.md) | ● | — |
| 7.13 | Voz e áudio | [áudio](../design/audio-direction.md) | ◐ | Kokoro não ouvido |
| 7.14 | Mecânicas simuladas | GDD, seção 9 | ● | — |
| 8 | Learning Engine e eventos | [eventos](../architecture/learning-events.md) | ◐ | Valores a calibrar |
| 9 | IA substituível, validada, com cota | AI Gateway, [provedores](../research/ai-providers.md) | ◐ | Limite grátis só no painel da sua conta |
| 10 | Arquitetura comparada | [infraestrutura](../research/infrastructure-research.md) | ● | Protótipos listados |
| 11 | Custos em 5 escalas | [custos](cost-estimates.md) | ◐ | Itens não orçados pedem propostas |
| 12 | LGPD e ameaças | [LGPD](../security/privacy-lgpd.md), [ameaças](../security/threat-model.md) | ◐ | P-09; cláusulas de fornecedores |
| 13 | Administração | [conteúdo](../architecture/content-schema.md), seção 6 | ● | — |
| 14 | Pipeline de conteúdo | conteúdo, seção 7 | ◐ | Sem validação humana (C-23) |
| 15 | Testes | [estratégia](../testing/test-strategy.md) | ● | Execução depende de código |
| 16–17 | Roadmap e 22 riscos | [roadmap](implementation-roadmap.md), [riscos](risk-register.md) | ● | — |
| 18 | Trabalho com IA | [ai-workflow](ai-workflow.md) | ● | — |
| 19 | Documentos obrigatórios | [índice](../README.md) | ● | — |
| 21 | Regras de pesquisa | fontes, com data e nível de leitura | ● | — |
| 22 | Critérios de encerramento | [revisão da Fase 0](phase-0-review.md) | ◐ | 3 parciais |
| 23 | Relatório executivo | Entregue na conversa; resumo em [revisão da Fase 0](phase-0-review.md) | ● | — |
| 20 | Decisões | [registro](../decisions/decision-log.md), [pendentes](../decisions/pending-decisions.md) | ● | — |

## 2. Requisito → critério → fase

| Requisitos | Critérios | Fase completa |
|---|---|---|
| FR-001 a 007 | AC-01, AC-17, AC-22, AC-33, AC-36 | 1; bloqueio antes da 1ª conta externa |
| FR-101 | AC-12 | 3 |
| FR-102, 103, 405 | AC-04 | 2 e 3 |
| FR-104 | AC-37 | 3 |
| FR-105 a 108 | AC-10, AC-11 | 2 e 3 |
| FR-109, 118 | AC-11 e [limites de fala](../research/speech-technology.md) | 3 |
| FR-110, 501 a 505 | AC-03b, AC-18, AC-19, AC-26, AC-27, AC-29 | 1 a 3 |
| FR-111 a 113 | AC-05, AC-16 | 3 |
| FR-116, 117 | AC-31 e lote piloto | 3 |
| FR-119 | AC-28 | 3 |
| FR-201 a 205 | AC-14, AC-34 | 2 a 7 |
| FR-301 a 306, 308 a 311 | AC-02, AC-03, AC-06, AC-07, AC-08, AC-20, AC-21, AC-23, AC-32 | 4 |
| FR-314, 406 | AC-04, AC-05 | 6 |
| FR-401 a 404 | AC-03, AC-13, AC-14, AC-15, AC-38 | 2 |
| FR-407 | AC-24, AC-25 | 7, antes de 12 meses |
| FR-601 a 606 | AC-26, AC-30, AC-31, AC-35 | 2 a 5 |

Sem critério próprio, por serem desejáveis ou futuros: FR-114, 115, 307, 312, 313. Recebem critério quando entrarem em uma fase. De FR-114, só o XP foi antecipado (C-43), coberto por `experience.test.ts`.

## 3. Inconsistências corrigidas nesta revisão

| # | Inconsistência | Solução | Documentos |
|---|---|---|---|
| 1 | C-03 dizia "B1 primeiro", contra sua decisão | Paralelo restaurado; proposta virou P-02 | decisões, currículo, roadmap, riscos |
| 2 | Recalcular para sempre × apagar eventos em 12 meses | Retrato + baldes, com garantias limitadas (T-24) | eventos, dados, motor, AC-15, AC-24, AC-25 |
| 3 | Mesmo cálculo mudaria conforme o dia | Data de referência obrigatória | eventos, motor, testes |
| 4 | Teto de 20% por pessoa com um só usuário | Garantia + fundo (T-25) | AI Gateway, abuso, AC-26 |
| 5 | Escrita corrigida ficava em cache sem dono | Cache só para texto nosso (T-26) | AI Gateway, dados, dicionário, AC-29 |
| 6 | "RLS com token" × "só o servidor escreve" | Leitura com RLS; escrita por função (T-23) | dados, NFR-10, AC-33 |
| 7 | "Fila local de ações" × motor no servidor | Uma ação pendente; Academy com até 50 respostas | API, motor narrativo, sistema, UX |
| 8 | Um só aviso para IA fora do ar | Motivos separados | AI Gateway, API, UX, AC-19 |
| 9 | "Nunca chega ao jogador", "0 vazamentos" | Garantia, mitigação, taxa e risco separados | segurança de IA, AC-08, AC-18, AC-27, NFR-19 |
| 10 | Nomes diferentes para os modos de correção | Imersivo, equilibrado, intensivo (T-27) | GDD, UX, FR-308 |
| 11 | Dois orçamentos de peso | Tabela única | celular, motor de jogo, AC-32 |
| 12 | 12 trocas × 6 trocas por conversa | Padrão 6, máximo 12 | GDD, conteúdo |
| 13 | Três jeitos de usar o dicionário por teclado | "Explorar palavras" + setas | dicionário, acessibilidade, AC-23 |
| 14 | Item "publicado" sem dizer quem revisou | Quatro estados (T-31) | conteúdo, currículo, AC-31 |
| 15 | Reverter versão ignorava partidas abertas | Regras por tipo de versão | motor narrativo, AC-30 |
| 16 | Backup restaurado traria de volta conta excluída | Lista de exclusões | dados, implantação, AC-22 |
| 17 | Exclusão e bloqueio só na Fase 8, com cadastro antes | Antes da primeira conta externa | roadmap, FR-005, FR-604 |
| 18 | Unidade B1-02 cobrava estrutura acima do nível | Alvo vira perfect simples; contínuo é ampliação | currículo |
| 19 | Custos com IA paga × MVP grátis | Tabela própria do MVP | custos |
| 20 | Domínio próprio parecia depender de mover o DNS | Pages com CNAME (T-30) | infraestrutura, implantação |
| 21 | "Lacuna de mercado" contrariada por fonte oficial | Diferencial reescrito como hipótese | concorrentes, R-27 |
| 22 | Fase 0 "concluída" só porque os arquivos existiam | Situação por critério | revisão da Fase 0, índice, CLAUDE.md |
| 23 | Leitura e escuta não alcançavam "Demonstrado"; 2 produções certas também não | Evidência forte inclui material inédito; limiar 0,55 (era 0,60) | motor, currículo, AC-38 |
| 24 | O tempo rebaixava quem nunca errou | Vira "a revisar" | motor, testes |
| 25 | Ajustes ficavam fora do recálculo e travariam a compactação | Entram na função; comparação na data do estado | eventos, dados, AC-15 |
| 26 | Garantia de cota podia ser consumida por outros | Contador do fundo | AI Gateway, AC-26 |
| 27 | Piloto dependia de unidades ausentes e tinha pouco material | Novo lote fechado; 8 semanas só com 6 unidades de B1 | currículo, roadmap |
| 28 | Um erro gerava recomendação em um documento e nada em outro | Sugestão leve × dificuldade | motor, AC-04 |
| 29 | Capacidade do banco contava só eventos | Fator 1,5; 16 usuários, não 24 | dados, custos |

As linhas 23 a 29 vieram de uma revisão independente feita por outra IA, que leu todos os documentos. Isso não substitui revisão por pessoa.
