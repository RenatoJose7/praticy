# GDD: Stories

**Responsabilidade:** o desenho do jogo, **sem conteúdo de campanha**. Este documento é público para Renato e não contém spoilers.

## 1. Pilares

1. **A história vem primeiro.** Teste: alguém fluente em inglês gostaria de jogar?
2. **Entender tem consequência**, nunca sermão.
3. **O inglês é o mundo**, não o exercício.
4. **Errar é continuar**, por outro caminho.
5. **Tudo o que é essencial existe sem IA.** A campanha vai do começo ao fim com conteúdo escrito; a fala livre é um extra.

## 2. Ciclo de jogo

Explorar → conversar → descobrir → interpretar → decidir → ver a consequência.

| Momento | Perspectiva |
|---|---|
| Deslocamento e observação | Top-down |
| Conversas e exames importantes | Primeira pessoa ilustrada |
| Transições e clímax | Quadros cinematográficos |

## 3. Verbos do jogador

Andar, observar, examinar, conversar, escolher, **digitar livremente**, ler, ouvir de novo, consultar palavra, usar um fato conhecido.

Não há combate, inventário de recursos, economia, sobrevivência, evolução de atributos nem missão de enchimento.

## 4. Diálogo híbrido

| Tipo | Quem escreve | Uso |
|---|---|---|
| **Fixo** | Autor | Introduções, revelações, fatos obrigatórios, emoção, transições |
| **Opções** | Autor | Decisões com consequência |
| **Livre** | Jogador digita, IA interpreta o personagem | Perguntas, esclarecimentos, aprofundamento |

Regras:

- Toda informação necessária para terminar está em falas **fixas**.
- Texto livre pode revelar mais cedo ou com mais detalhe algo **já liberado**; nunca cria fatos.
- O motor traduz o texto em **intenção** de uma lista fechada. Só a intenção validada afeta o estado.
- Antes de consequência importante vinda de texto livre, o NPC **reage pedindo confirmação dentro da cena** ("So you're saying...?"). Evita punir erro de interpretação do sistema.
- Limite por conversa livre: definido por cena, **6 trocas por padrão e 12 no máximo**, com encerramento natural escrito.
- Sem IA (conta, cota ou queda), a conversa livre vira opções escritas. No MVP isso vale para todas as contas, menos a do Renato.

## 5. Compreensão e consequência

O motor separa cinco situações:

| Situação | Exemplo neutro | Tratamento |
|---|---|---|
| Erro linguístico compreensível | "I was in home" | Sem efeito narrativo; vai para o estudo |
| Mensagem incompreensível | Frase sem sentido claro | NPC pede para repetir |
| Escolha consciente | Mentir a um personagem | Consequência narrativa |
| Interpretação equivocada | Ir ao lugar errado | Caminho alternativo |
| Informação não descoberta | Não examinou um documento | Silêncio; oportunidade perdida |

Falta de conhecimento cultural ou técnico é apoiada pelo dicionário e nunca pune.

**Justiça:** todo fato que muda o final aparece em pelo menos **duas** oportunidades e em dois formatos (fala e texto).

## 6. Dificuldade linguística

Cada fala essencial pode ter variantes: **base**, **simplificada** e **rica**.

- As variantes compartilham os mesmos `facts`. O validador recusa variante que perca fato, nome, número ou horário.
- Variantes são **escritas e revisadas antes**, não geradas durante o jogo.
- O jogador escolhe: automático, mais simples, original.
- O catálogo mostra a faixa recomendada e não bloqueia.

Na primeira campanha: faixa **B1**, com variante simplificada para A2+.

## 7. Correção linguística

| Modo | Durante a cena | Depois |
|---|---|---|
| Imersivo (padrão) | Nada, só um marcador discreto | Resumo ao fim do capítulo |
| Equilibrado | Linha curta fora da fala do NPC | Resumo |
| Intensivo | Painel com explicação | Resumo detalhado |

Em cenas marcadas como emocionais, todos os modos viram imersivo. O feedback tem cor, ícone e área próprios, separados do personagem.

## 8. Apoio

Dicionário (prioritário), repetir fala, velocidade 0,8×/1×, legenda em inglês, tradução integral **sob pedido**, diário de fatos **já percebidos**, sem interpretá-los pelo jogador.

## 9. Mecânicas por campanha

Módulos opcionais: documentos, e-mail, terminal simulado, computador simulado, linha do tempo. Uma campanha só declara o que a história pede.

Terminais são **simulações fechadas**: lista de comandos reconhecidos com respostas escritas. Nada é executado.

## 10. Finais

3 a 5 por campanha, todos escritos como desfechos completos. O jogo não mostra "2 de 5 finais" antes da primeira conclusão, para não entregar a estrutura.

## 11. Classificação de conteúdo

Cada campanha declara temas sensíveis **sem revelar o enredo** (ex.: "luto", "tensão psicológica"). Avisos detalhados ficam atrás de um botão "pode conter spoiler". A autoclassificação indicativa brasileira deve ser avaliada (P-09).

## 12. Primeira campanha: parâmetros abstratos

| Parâmetro | Proposta |
|---|---|
| Duração | 90 a 150 min |
| Capítulos | 4 a 5 |
| Ambientes | 3 a 5 |
| Personagens falantes | 4 a 6 |
| Finais | 3 a 5; número exato só na área lacrada |
| Falas autorais | 600 a 900 |
| Faixa | B1 |
| Gênero | Mistério, seguido de gêneros variados (C-22) |
| Origem | Obra em domínio público, creditada após o final (C-21, T-20) |

## 13. Catálogo variado

| Formato | Duração | Origem | Exemplos |
|---|---|---|---|
| **Histórias** | 90 a 150 min | Adaptadas de domínio público | mistério, terror, romance, final feliz |
| **Situações** | 10 a 15 min | Roteiro funcional, sem enredo literário | entrevista de emprego, passaporte, fazer um pedido |

As Situações são baratas, úteis no dia a dia e podem ser repetidas com variações. São escritas por IA, pois não há obra para adaptar: funcionam como simulação, não como história. Uma História só começa quando a anterior estiver validada, para conter o escopo. Terror segue T-19.

**Fatia vertical:** um episódio autônomo de ~15 min, que **não** pertence à campanha, para você testar tudo sem spoiler. Será uma **Situação** com pequeno mistério.

## Variedade entre histórias

Pedido do Renato em 31/12/2026: as próximas histórias mudam de **cenário**, de **situação** e de **assunto**. As duas primeiras usam o mesmo saguão à noite; a terceira não pode repetir recepção, portaria, turno da noite nem objeto guardado no balcão. Isso exige desenhar um mapa novo antes de escrever.

**Capa:** toda história tem a sua, em `tools/art/covers.ts` (`node tools/art/render.ts landscape cover-<id>`). O mesmo desenho é o cenário de quem joga sem mapa. Pedido do Renato em 31/12/2026.
