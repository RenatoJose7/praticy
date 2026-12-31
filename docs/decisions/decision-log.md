# Registro de decisões

**Responsabilidade:** o que foi decidido, por quem e com que certeza. Pendências em [pending-decisions.md](pending-decisions.md). Data-base: 2026-12-29.

## 1. CONFIRMADA PELO USUÁRIO

Só mudam com sua aprovação.

| ID | Decisão |
|---|---|
| C-01 | Duas aplicações e um núcleo compartilhado, com uma conta |
| C-02 | Somente inglês; níveis de A1 a C2 |
| C-03 | **A1 e B1 em produção paralela.** Em 29/12/2026 registrei por engano "B1 primeiro"; você corrigiu e a decisão original foi restaurada. A alternativa está em P-02 |
| C-04 | Sem conversa livre contínua por voz com IA **na primeira versão**. A ideia de incluí-la depois está **suspensa** (P-16) |
| C-05 | Histórias sem combate |
| C-06 | 2D em pixel art, com cenas em primeira pessoa e momentos cinematográficos. O mapa visto de cima foi trocado pela vista lateral em 2.5D (C-33) |
| C-07 | Campanhas majoritariamente lineares, com ramificação controlada e mais de um final |
| C-08 | NPCs híbridos: texto escrito e IA limitada |
| C-09 | Você conhece só a premissa antes de jogar |
| C-10 | Cadastro público, para maiores de 18 anos |
| C-11 | Gemini como preferência, com provedor substituível. Para a correção de textos, vale a OpenAI (C-34) |
| C-12 | Custo desejado de R$ 0 por mês |
| C-13 | Gamificação moderada |
| C-14 | Preferência por monorepo |
| C-15 | Sem SaaS antes da validação |
| C-16 | Nenhuma implementação antes da aprovação |
| C-17 | React + Vite, Hono e Cloudflare no lugar de Next.js e Vercel |
| C-18 | Cadastro público mantido |
| C-19 | MVP sem IA paga: só o plano grátis do Gemini. **Alterada por você em 29/12/2026** (C-34) |
| C-20 | Um único repositório público, usado como portfólio, inclusive com as campanhas. Você se compromete a não abrir os arquivos lacrados. **Alterada em 29/12/2026** (C-38) |
| C-21 | Histórias **adaptadas**, não criadas do zero por IA nem por você |
| C-22 | Catálogo variado: terror, mistério, romance, final feliz e situações práticas (entrevista, passaporte, pedidos) |
| C-23 | Sem revisor profissional: produção e revisão por IA. Revisão por IA **não** conta como validação humana (T-31) |
| C-24 | Endereço em subdomínio da Mireva; nome escolhido por você |
| C-25 | Sem avaliação de pronúncia paga |
| C-26 | Teste externo de inglês será feito por você, em data a combinar |
| C-27 | **Meta de longo prazo: levar o aluno até C1**, junto com prática de conversa fora da plataforma. Primeiro valida-se com A1 e B1; o conteúdo só se amplia depois |
| C-28 | A partir de B1, recomendar uma conversa semanal com uma pessoa; a plataforma prepara o tema antes e transforma as dificuldades em estudo depois |
| C-30 | Fase 0 aprovada e Fase 1 autorizada em 29/12/2026 |
| C-31 | Estética próxima da do Duolingo (branco, cantos e fonte arredondados), pedida em 29/12/2026. Cores, mascote e detalhes são [proposta em avaliação](../design/design-system.md) |
| C-32 | Fatia vertical autorizada em 29/12/2026 |
| C-33 | Cenário das histórias em 2.5D visto de lado, com luz e profundidade, inspirado em *FNAF: Into the Pit* como referência de estilo, sem copiar arte. Andar também pelo teclado, com E para interagir. Pedido em 29/12/2026 |
| C-34 | IA paga da OpenAI para corrigir as suas lições, com crédito pré-pago. Não autoriza recarga automática nem outro uso |
| C-37 | Modelo da correção: `gpt-6-luna`, o mais barato, escolhido por você em 29/12/2026 |
| C-38 | Publicação no GitHub como v0.1, autorizada em 29/12/2026. O segredo do episódio de teste vai junto; o das **próximas** campanhas ficaria em repositório privado. **Alterada em 30/12/2026:** as histórias ficam todas neste repositório público |
| C-39 | Licença: todos os direitos reservados (P-14). Notas pessoais e avaliação de risco legal ficam fora do repositório (P-13) |
| C-40 | Cada tarefa em branch e worktree próprias, com PR. Renato revisa e faz o merge; agentes nunca fazem |
| C-41 | E-mails do sistema pelo Resend, com código para digitar na tela |
| C-42 | O protagonista das histórias continua sendo o mascote, nunca um humano: sem o balão na mão, com cachecol amarelo e um pouco maior. *Into the Pit* é referência só de movimento e sprites. Pedido em 29/12/2026 |
| C-43 | XP antecipado da Fase 3: o mascote fica dentro da roda de XP, que enche ao terminar aula ou história. "Amigos" aparece com cadeado, ainda não disponível; o cadeado não autoriza construir a função. Pedido em 30/12/2026 |
| C-44 | Correção por IA para **todas as contas**, pedida por você em 31/12/2026. Altera C-34 e T-18. Continua sem recarga automática |
| C-35 | Toda palavra das histórias tem tradução, e não só as expressões |
| C-36 | Cada história mostra o personagem em uma pose própria na capa |
| C-29 | De B2 em diante, mais material real (artigos, podcasts, vídeos) e menos aulas prontas. Material de terceiros é só **referência**: link para o original e exercícios com texto nosso, sem copiar |

### Tensões encontradas

| Decisão | Tensão | Tratamento |
|---|---|---|
| C-10 + C-19 | Cadastro aberto, mas o plano grátis não pode receber dados de outras pessoas | T-18: IA só na sua conta; demais usam tudo sem IA |
| C-10 + C-22 | Terror com cadastro aberto e idade só declarada | T-19: conteúdo leve até haver parecer (P-09) |
| C-20 + C-09 | Segredos ficam legíveis no GitHub | T-15: arquivos marcados e recolhidos; vale o seu compromisso |
| C-21 + C-09 | O título da obra pode entregar o final | T-20: obra creditada só depois do final |
| C-22 + C-21 | Situações práticas não têm obra para adaptar | T-21: roteiro funcional, sem enredo literário |
| C-23 | IA revisando IA repete pontos cegos | T-22, T-31 e risco residual **alto** em R-02 e R-06 |
| C-03 + C-23 | Dois níveis em paralelo, uma pessoa e sem revisor | T-28: pares, piloto 2 + 2 e medidas; R-01 residual **alto** |
| C-03 | Sem A2, quem termina A1 não chega a B1 | T-29: ponte; R-25 |

## 2. RECOMENDAÇÃO TÉCNICA

| ID | Recomendação | Motivo | Reverter se |
|---|---|---|---|
| T-01 | pnpm Workspaces, sem Turborepo | Poucos pacotes | CI > 5 min |
| T-02 | React + Vite + Hono em um Worker (aprovada: C-17) | Uso comercial permitido, estáticos grátis | — |
| T-03 | Phaser 4 | Versão atual | Falha grave no episódio-teste |
| T-04 | Texto em HTML sobre o canvas | Dicionário e acessibilidade | — |
| T-05 | Formato narrativo próprio, executado no servidor | Segredos, validação e variantes | H-08 |
| T-06 | FSRS com `ts-fsrs` | Evidência e licença MIT | — |
| T-07 | Modelo Beta com evidência ponderada | Explicável com pouco dado | Milhares de usuários |
| T-08 | Supabase + R2 + backup externo diário | Custo e região | Limites atingidos |
| T-09 | Conteúdo em Git; painel mínimo | Revisão e validação | Autor não técnico recorrente |
| T-10 | Voz reconhecida no dispositivo; sem nota de pronúncia | Privacidade e precisão | Surgir opção gratuita confiável |
| T-11 | Áudio pré-gerado com Kokoro | Custo zero por uso | Qualidade reprovada na escuta |
| T-12 | Glosas geradas na produção e revisadas | Rapidez e correção | — |
| T-13 | Um domínio, sessão em cookie `HttpOnly` | Sessão única e segura | — |
| T-14 | Dados de terceiros só em IA paga com limite | Termos do provedor | Provedor gratuito sem treino |
| T-15 | Campanhas em pasta `sealed/` do mesmo repositório, com aviso e diffs recolhidos | Spoilers e C-20 | Você ler algo sem querer |
| T-16 | Fatia vertical antes de ampliar conteúdo | Testa a maior aposta cedo | — |
| T-17 | IA nunca decide domínio sozinha: regras, listas de respostas e contestação também contam | Erros de correção | — |
| T-18 | IA ligada só na conta do Renato. **Alterada em 31/12/2026** (C-44, T-77) | Custo controlado (C-34) | Orçamento para outras pessoas |
| T-19 | Terror psicológico, sem violência gráfica nem tema sexual | Menores e classificação | Parecer jurídico |
| T-20 | Catálogo diz "adaptada de um clássico"; autor e obra aparecem nos créditos, após o final | Spoiler e direito moral de autoria | — |
| T-21 | Dois formatos: **Histórias** (adaptadas) e **Situações** (10 a 15 min) | Variedade com pouco escopo | — |
| T-23 | Leitura com token do usuário e RLS; escrita só por funções do servidor | "RLS" e "só o servidor escreve" se contradiziam | Protótipo lento |
| T-24 | Compactar eventos após 12 meses em retrato + baldes, com recálculo limitado | Menos dado pessoal e espaço | Pesquisa longa consentida |
| T-25 | Cota dividida por garantia + fundo comum; sozinho, usa tudo | 20% por pessoa desperdiçava 80% | Uso real |
| T-26 | Cache compartilhado só para texto escrito por nós | Texto do aluno sobrevivia à exclusão da conta | — |
| T-27 | Modos imersivo, equilibrado e intensivo em todos os documentos | Nomes divergiam | — |
| T-28 | Produção paralela por situações-espelho; piloto de 2 + 2 unidades | Mantém C-03 com menos custo | Economia do par < 15%; só 16 das 30 unidades têm par |
| T-29 | Ponte A2 de 10 minimódulos | Não há curso de A2 | A2 pronto |
| T-30 | Subdomínio por Pages com CNAME se o DNS estiver fora da Cloudflare | Evita mover o domínio da Mireva | DNS já na Cloudflare |
| T-31 | Estados `ai_reviewed`, `pilot`, `human_validated` | Não chamar triagem por IA de validação | — |
| T-32 | Correção em duas etapas: pista, depois forma | Induzir autocorreção rende mais [A11] | Alunos rejeitarem |
| T-22 | Revisão por duas passagens independentes de IA, sem ver a resposta esperada, mais regras automáticas | Reduz erro sem revisor humano | Contestação > 5% |

| T-33 | Banco local e de teste em **PGlite** (Postgres dentro do Node), com as mesmas migrations | Supabase local exige Docker, ausente na sua máquina, e muito disco | Diferença encontrada em relação ao Supabase real |
| T-34 | API fala com o Supabase por HTTP, sem a biblioteca oficial | Pacote menor no Worker; dois acessos com a mesma interface | Precisar de tempo real ou arquivos |
| T-35 | Biome para estilo e análise | Uma ferramenta só, rápida | Faltar regra necessária |
| T-36 | Nem o servidor escreve direto em tabela: só executa funções | Reforça T-23; erro na API não altera tabela alguma por fora | Função virar gargalo |
| T-37 | Link mágico, Turnstile e segundo fator ficam para a publicação | Dependem de contas externas; o servidor já aceita o código do Turnstile | — |
| T-38 | Banco local para programar e testar; Supabase de teste por `pnpm dev:supabase`, com `pnpm supabase:check` repetindo o AC-17 no serviço real | Rapidez e trabalho sem internet, sem descobrir diferenças só na publicação | Manter os dois custar mais do que ajuda |
| T-39 | Conteúdo compilado em `packages/content/sealed/pack.json` por `pnpm content:build`; a CI recusa pacote desatualizado | O Worker não lê arquivos; o pacote fica só no servidor | Pacote passar de 1 MB |
| T-40 | Regra fixa de *for/since* corrige também o que se escreve nas histórias | Funciona sem IA e para todas as contas; na dúvida, não acusa | Contestação > 5% |
| T-41 | Rascunho (`draft`) só aparece no ambiente de teste; o Worker não o entrega | Mantém a exigência das três revisões | — |
| T-42 | O mapa é um atalho: toda ação dele também está em botões, e a história continua se o Phaser não abrir | Acessibilidade e aparelhos sem WebGL | — |
| T-43 | Cenário e pessoas modelados em shader (`tools/art/*.glsl`), reduzidos a pixel art por `pnpm art stage`; medidas e colisões em `apps/stories/src/map/layout.ts` | Arte própria, luz coerente, sem licença a conferir | Segundo cenário custar mais que arte encomendada |
| T-44 | O servidor diz quem está em cada lugar só da cena atual | O navegador não recebe quem ainda vai aparecer | — |
| T-45 | Dicionário palavra por palavra em `content/lexicon/words.yaml`, comum a todas as histórias; o validador recusa palavra sem tradução | A segunda história só acrescenta as palavras novas | Sentido errado por falta de contexto em mais de 5% das consultas |
| T-46 | Música, ambiente e efeitos próprios, tocados por código no navegador (`apps/stories/src/music.ts` e `packages/ui/src/sound.ts`) | Sem arquivo, licença ou custo | Você não gostar do resultado |
| T-47 | No fim, voltar a qualquer conversa que muda o rumo (`POST /playthroughs/:id/rewind`); cria partida nova e não apaga a aprendizagem | Uma escolha errada não esconde a parte boa | — |
| T-48 | Correção por IA com `gpt-6-luna` (C-37; [preço consultado em 29/12/2026](https://developers.openai.com/api/docs/pricing): US$ 0,10 e US$ 0,50 por milhão de tokens), 40 textos por dia no site inteiro. Opinião à parte: não muda acerto, domínio nem história | Mantém T-17; cerca de US$ 0,0001 por texto curto, calculado com os tokens medidos em 6 correções reais, todas certas (só 2 frases, 3 vezes cada) | Erro frequente ou gasto acima do estimado |
| T-49 | Painel "Hoje": próxima aula em destaque, caminho das unidades, semana, palavras consultadas e história em andamento. Mostra só o que existe: unidade sem aula aparece como prevista | Pedido em 29/12/2026; mantém a pergunta "o que faço agora, e por quê?" | Você achar que distrai da aula |
| T-50 | Aula começada vem antes de aula nova; o dia da semana é calculado no aparelho | Terminar antes de abrir outra; o servidor não sabe o fuso | — |
| T-51 | Personagem com traje de professor (pose `teacher`) na Academy; trilha das unidades sobre paisagem de pontinhos; aula concluída em verde com sinal de feito, atual em azul e prevista tracejada | Pedido em 29/12/2026; o estado aparece também em texto e forma, não só em cor | — |
| T-52 | Blocos cinza (`Skeleton`, `Loading`) enquanto conta e conteúdo carregam; a troca de tela usa a última conta lida e confere em segundo plano | Pedido em 29/12/2026. Medido no mesmo dia: cada consulta ao Supabase leva de 0,23 a 1 s, com o projeto em `us-west-2` (Oregon) | Projeto movido para São Paulo |
| T-53 | Supabase de teste refeito em São Paulo (`sa-east-1`), escolhida em "Specific regions" | Medido daqui em 29/12/2026, com a conexão aberta: 26 a 79 ms por consulta, contra 230 a 1.000 ms em Oregon. `pnpm supabase:check` passou | — |
| T-54 | Código e link no mesmo e-mail, gerados pelo Supabase e enviados pelo Resend por HTTP, sem biblioteca. 6 tentativas por e-mail a cada 15 minutos | O código evita trocar de aparelho; o link salva quem foi barrado. Um milhão de combinações com 6 tentativas torna a adivinhação inviável | Modelos do Supabase (não editáveis no plano grátis) |
| T-55 | Aula e história valem 50 XP, "em outra situação" vale 20, e cada 100 XP abrem uma etapa. Só a primeira conclusão conta. O total é calculado do histórico, sem saldo guardado | Aula e história duram quase o mesmo (10 a 12 min); o que já foi feito conta, sem mudar o banco | Conteúdo retirado ou aula com exercício novo (o total cairia); retrato dos eventos após 12 meses, que precisa guardar as conclusões |
| T-56 | Tela Hoje mais larga, com menu e laterais parados e rolagem só no centro. Um cenário por nível (campos, praia, serra, cidade) e cadeado no que não tem aula. A2 e B2 aparecem trancados, sem unidades | Pedido em 30/12/2026. Mostrar A2 e B2 não muda a ordem de produção (C-03) nem inventa currículo | C1, que ganhará cenário próprio |
| T-70 | No servidor Node com Supabase, restringir a IPv4 a resolução automática do host configurado. Restaurar o lookup ao encerrar | Em 29/12/2026, quatro GET de saúde com pausas de 6 s passaram de 3.089 para 751 ms em média | DNS local corrigido ou host sem IPv4 |
| T-71 | Consultar Auth e perfil com RLS em paralelo no PostgREST. Exigir IDs iguais e conta ativa. Ao renovar, reler o perfil. Manter o banco local sequencial | Elimina uma espera em série sem guardar sessão, perfil ou flags. A leitura e a gravação da partida continuam separadas | Mudança na identidade usada pela RLS |
| T-72 | Preparar módulo e imagens do mapa ao carregar um catálogo com histórias. Manter o botão escolhido pressionado durante o envio, aguardando o servidor | Em 29/12/2026, mediana de três aberturas isoladas no Chromium passou de 822 para 60 ms com preparo concluído | Custo de transferência ou lentidão no catálogo |
| T-73 | Roupas do mascote em peças separadas (`tools/art/character.glsl`), vestidas por cima de qualquer pose: obra, chef, detetive, astronauta, pijama, pirata, mago, rei e caipira. A pessoa escolhe na Conta; a escolha fica só no aparelho, como a aparência | Pedido em 30/12/2026; roupa nova não exige redesenhar o mascote, e guardar no aparelho dispensa mudar o banco | Pedido para a roupa acompanhar a conta em outros aparelhos |
| T-74 | Avisos de erro em `/academy/avisar`, lidos no Painel. O print é reduzido no aparelho para JPEG de até 500 kB e guardado no próprio banco, por 90 dias. 1 aviso a cada 3 minutos (pedido em 30/12/2026) e 20 por dia, por conta | Sem contratar armazenamento nem depender de e-mail; refazer a imagem apaga local e data da foto | Avisos passarem de 100 MB no banco, ou você querer aviso por e-mail |
| T-75 | Teste de nível em dois blocos de 13 perguntas: começa pelo A2 e, com 60% de acerto, sobe para o B1; senão, desce para o A1. O resultado é uma faixa por competência, com confiança baixa ou média, e só define onde as aulas novas começam. Quem passa no A2 começa pelo B1; os demais, pelo A1, pois o A2 ainda não tem aulas. O servidor corrige e guarda só no fim; o andamento fica na aba | Cerca de 10 minutos, sem calibrar itens e sem declarar domínio. “Não sei” reduz o chute | Itens calibrados, aulas de A2 ou a ponte publicada |
| T-76 | Roupas do mascote liberadas por XP total, de 50 a 1000, em tela própria (`/academy/guarda-roupa`). A trava fica só na tela: roupa é enfeite e a escolha continua no aparelho. As quatro primeiras cabem nos 240 XP da v1. Pedido em 31/12/2026 | O XP passa a servir para alguma coisa | Ninguém abrir o guarda-roupa |
| T-77 | IA para todos: 10 correções por pessoa e 300 no site inteiro, por dia. Contas nascem com acesso (`0006`); `none` tira de alguém; a chave do Painel desliga para todos | Pior caso abaixo de US$ 0,40 por dia, pelo mesmo cálculo de T-48; uso comum, centavos. Falta conferir o adendo de dados da OpenAI | Teto atingido com frequência ou gasto acima do estimado |

## 3. HIPÓTESE A VALIDAR

| ID | Hipótese | Como validar |
|---|---|---|
| H-01 | Tempo equilibrado em quatro frentes de 25% | 8 semanas de uso |
| H-02 | Pesos de evidência | Comparar estado com teste externo |
| H-03 | Reavaliar em 7 e 30 dias | Taxa de esquecimento |
| H-04 | Novo diagnóstico a cada 12 semanas | Mudança observada |
| H-05 | Adivinhar antes de ver a glosa ajuda | Retenção dos dois modos |
| H-06 | Forma de onda ajuda na autocomparação | Entrevista |
| H-07 | Biblioteca de análise de texto suficiente | Teste em 500 frases |
| H-08 | Formato próprio é bom de escrever | Mesma cena em Ink |
| H-09 | Personalizar FSRS só após 1.000 revisões | Erro de previsão |
| H-10 | Pesos do recomendador | Aceitação das sugestões |
| H-11 | Retenção de 80% como meta de produto | 8 semanas |
| H-12 | Evidência perde metade do peso após 90 dias | Teste de retenção |
| H-13 | Limiares de 70% e 60% para nível | Teste externo |
| H-14 | Uma chamada serve para NPC e correção | Avaliação de IA |
| H-15 | Confiança mínima de 0,7 | Curva de acerto |
| H-16 | Orçamentos de peso | Medição |
| H-17 | Volume de arte por campanha | Episódio-teste |
| H-18 | Limites de uso | Consumo real |
| H-19 | 30 pessoas para calibrar nível | Análise estatística |
| H-20 | Metas de qualidade de IA | Primeira rodada |
| H-21 | Critério para pronúncia | Comparação com professores |
| H-22 | Cortes de gestão do piloto | Primeiro lote |
| H-23 | Parâmetros da divisão de cotas | Consumo real |
| H-24 | Vozes sintéticas servem para treinar percepção | Teste com voz humana nova |
| H-26 | Limiares do motor: 0,55 para "Demonstrado" e 0,45 para voltar | Comparar com teste externo |
| H-25 | Ponte de 10 minimódulos basta para entrar em B1-01 | Acerto na primeira unidade |
| H-27 | Corte de 60% por bloco no teste de nível | Comparar com o acerto nas primeiras aulas |

## 4. LIMITAÇÃO IDENTIFICADA

| ID | Limitação |
|---|---|
| L-01 | O sistema não substitui conversa espontânea com pessoas |
| L-02 | Não há avaliação confiável e gratuita de pronúncia |
| L-03 | Nível interno é estimativa, não certificação |
| L-04 | Um usuário não prova eficácia |
| L-05 | O limite gratuito do Gemini não é público; só no painel da conta |
| L-06 | NPC com IA pode insinuar algo falso; os filtros reduzem, não eliminam ([classes](../security/ai-security.md)) |
| L-07 | O jogo exige internet |
| L-08 | 20 estudos tiveram o texto completo consultado (método, resultados e limites, sem ler cada página); os demais, só resumo. O nível de cada um está nas [fontes](../research/academic-sources.md) |
| L-10 | Nenhum concorrente foi usado como aluno; o benchmark é documental |
| L-11 | A1 e B1 planejados cobrem parte das horas de cada nível; não há curso de A2 |
| L-12 | Eventos com mais de 12 meses não permitem recalcular regras que dependam de ordem, item ou texto |
| L-13 | Sem IA paga, escrita e fala de outras pessoas têm correção limitada |
| L-14 | Adendos de Supabase, Cloudflare, Resend e Sentry não citam a LGPD ([lista](../security/privacy-lgpd.md)) |
| L-09 | Algumas páginas de fornecedores não abriram ([educational-benchmark.md](../research/educational-benchmark.md)) |

## 5. ALTERNATIVA REJEITADA

| Alternativa | Motivo |
|---|---|
| Next.js na Vercel gratuita | Uso restrito a pessoal e não comercial |
| Phaser 3 | Versão anterior |
| Motor nativo (Unity, Godot) | Peso na web e texto pouco acessível |
| Ink ou Yarn como base | Estado e segredos no cliente; variantes ausentes |
| Microserviços | Complexidade sem necessidade |
| Painel de conteúdo completo | Custo alto para um autor |
| Conhecimento por rede neural ou TRI | Exige muito mais dados |
| IA decide o rumo da história | Contradições e vazamentos |
| Nota de fluência única | Precisão falsa |
| Ranking público | Não serve ao objetivo |
| Cota fixa de 20% por pessoa | Deixa 80% parado com um usuário |
| Recálculo ilimitado com eventos apagados | Impossível; ver T-24 |
| Modelo local no servidor | Sem hospedagem gratuita viável |
