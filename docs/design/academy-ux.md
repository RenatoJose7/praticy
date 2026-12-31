# Experiência da Academy

**Responsabilidade:** telas, navegação e estados. Regras de produto no [PRD](../requirements/academy-prd.md).

## 1. Princípio

Ao abrir, uma pergunta é respondida: **o que faço agora, e por quê?** O restante é secundário.

## 2. Mapa

```mermaid
flowchart LR
  H[Hoje] --> S[Sessão] --> F[Fechamento]
  H --> C[Curso] --> A[Aula]
  H --> P[Progresso] --> E[Evidências]
  H --> V[Vocabulário]
  A & S --> T[Tutor lateral]
  H --> ST[Stories]
```

Quatro destinos fixos: Hoje, Curso, Vocabulário, Progresso. No celular, barra inferior; no computador, lateral. O tutor abre como painel **com o contexto da tela**, não como seção.

## 3. Hoje

```
┌───────────────────────────────────────────────┐
│ Sua sessão de 30 min               [15 30 45] │
│                                               │
│ 1  Revisar 12 palavras               6 min    │
│ 2  "since" e "for"                   8 min    │
│    Apareceu em três conversas suas            │
│ 3  Aula: há quanto tempo?           12 min    │
│ 4  Escrever a um colega              4 min    │
│                                               │
│ [ Começar sessão ]                            │
├───────────────────────────────────────────────┤
│ Continuar a história →                        │
└───────────────────────────────────────────────┘
```

O motivo aparece só quando há um, em uma linha, com link para a evidência.

**Como está no código (30/12/2026, `apps/academy/src/today.tsx` e `trail.tsx`):** três colunas a partir de 1024 px, em até 1792 px de largura. O menu e as laterais ficam parados e só o centro rola; em janela baixa, a lateral que não couber rola sozinha. Abaixo de 1024 px, uma coluna só, na ordem abaixo.

1. **Esquerda, quem estuda:** cartão com o mascote em pé na paisagem, com a roupa escolhida, e a etapa em amarelo. Abaixo, nome, ponto de partida do teste de nível, barra de XP e a próxima roupa que ele libera, com o XP que falta. Depois, a semana de segunda a domingo, com os dias em que houve estudo ou consulta (dia vazio não é cobrado), aulas concluídas, histórias terminadas, palavras consultadas e "Amigos", com "Ainda não disponível".
2. **Centro, o que fazer:** um destaque só, nesta ordem: aula ou história que ficou no meio ("Continue de onde parou"); teste de nível, enquanto não for feito nem pulado; próxima aula, com objetivo e motivo. Com algo no meio, o convite ao teste desce para um cartão. A aula retomada abre no primeiro exercício sem resposta, com "Rever a explicação".
3. "Se sobrar tempo": as outras aulas sugeridas.
4. "Seu caminho": trilha das unidades sobre o cenário do nível, que se repete na vertical (`trail-*.webp`): campos no A1, praia no A2, serra no B1 e cidade no B2. Concluída: verde com sinal de feito. Atual: azul. Sem aula: cadeado, e não abre. Nível sem aula também tem cadeado, mas dá para olhar. Os nomes das unidades estão em `course.ts` e vêm do currículo; A2 e B2 ainda não têm unidades planejadas.
5. **Direita, o resto:** história em andamento.
6. "Você lembra?": até 6 palavras consultadas nas histórias, com a tradução escondida. Não gera evidência.
7. "Novidades": cartão com as três mais novas de `news.ts`, escritas à mão a cada entrega. Cada linha tem ícone e é um link inteiro.

**Menu (`frame.tsx`):** Academy, Stories, Roupas e, para administrador, Painel, no centro da tela, com ícone e nome. Cada ícone tem um gesto próprio (a página vira, a lanterna e a camisa balançam, o ponteiro gira) no mouse, no foco e uma vez na tela atual; sem movimento para quem pede menos animação. A Conta fica à direita, com a inicial do nome.

**Guarda-roupa (`wardrobe.tsx`):** o mascote grande com a roupa atual e as dez opções em ordem de XP. As bloqueadas aparecem apagadas, com cadeado e preço em XP.

**Tutorial (`tutorial.tsx`):** cinco passos com o mascote, em tela própria. Abre no primeiro acesso à tela Hoje. Terminar ou pular vale para a conta toda, e dá para rever pela Conta.

Falta: sessão com vários blocos seguidos, duração ajustável na tela e link do motivo para a evidência.

## 4. Sessão

- Tela única, sem menu. Progresso por blocos, não por porcentagem.
- Sair preserva o ponto exato.
- Correção no mesmo lugar da resposta: o que você escreveu, sugestão, motivo em uma frase.
- Cor nunca é o único sinal: ícone e texto distinguem **erro**, **pouco natural** e **alternativa**.
- "Minha resposta está certa" fica visível em todo item corrigido.
- Veredito incerto: "Não tenho certeza desta. Ela não afeta seu progresso."

## 5. Progresso

- Quatro competências, mais gramática e vocabulário como diagnóstico, cada uma com **faixa e confiança**: "Leitura: entre B1 e B2, confiança média".
- Cada objetivo abre a lista de evidências, com data e origem.
- Sem nota única de "fluência".
- Pouca evidência mostra "ainda não sabemos" e o que fazer para descobrir.

## 6. Estados obrigatórios

| Estado | Mensagem |
|---|---|
| Primeiro acesso | Objetivo, tempo e convite ao diagnóstico, que pode ser adiado |
| Sem revisões | "Nada vencido hoje." e próximo bloco |
| IA: cota do dia acabou | "O tutor volta às 5h. Aulas e revisões funcionam normalmente." |
| IA: conta sem acesso | "Nesta fase, o tutor com IA não está disponível na sua conta." Sem prometer data |
| IA: queda ou desligada | "O tutor está fora do ar. Sua pergunta ficou guardada." |
| IA: resposta incerta | "Não tenho certeza" e o que fazer: lista de verificação ou contestar |
| Sem rede | "Resposta guardada. A correção aparece quando a conexão voltar." |
| Voltou após pausa | Fila limitada, sem culpa: "Escolhemos 20 das 140 revisões" |
| Avaliação | Tutor e dicionário ausentes, com explicação antes de começar |

## 7. Linguagem

Interface em português no A1 e A2; opção de inglês a partir do B1. Botões dizem a ação ("Enviar texto", "Ver correção"). O personagem aparece, mas não fala nem cobra. Sem exagero ou cobrança por ausência.
