# Validação narrativa

**Responsabilidade:** garantir coerência e interesse **sem que você veja os segredos**.

## 1. Automática

O [validador](../architecture/narrative-engine.md) emite dois relatórios:

| Relatório | Leitor | Conteúdo |
|---|---|---|
| Público | Você | Contagens e situação: "Finais alcançáveis: ok. Bloqueios: 0. Avisos: 3" |
| Lacrado | Editor | Cena, fato e caminho de cada problema |

Mesmo o público evita números que revelem estrutura, como a quantidade de finais.

## 2. Papéis

| Papel | Vê segredos? |
|---|---|
| Você | Não |
| Autor (IA, em sessão separada) | Sim |
| Leitor de continuidade (IA em outra sessão) | Sim |
| Jogador de teste | Só ao jogar |

**Limite:** uma única pessoa de confiança que leia a história inteira melhora muito o resultado. IA revisando IA tende a repetir os mesmos pontos cegos.

## 3. Como evitar spoilers no processo

1. Campanha na pasta `sealed/`, com aviso no início de cada arquivo. O repositório é público e você se comprometeu a não abrir (C-20).
2. Sessões de escrita separadas das de programação.
3. Mensagens de commit e relatórios sem nomes nem eventos.
4. Defeitos descritos por ID: "act_7f3a leva a cena sem saída".
5. Você testa como jogador, em ambiente normal.
6. Decisão criativa sua chega como alternativa abstrata: "tom mais melancólico ou mais tenso no meio da história?".

Cuidado extra: a busca e os históricos do GitHub mostram trechos dos arquivos. Evite pesquisar nomes de campanha no repositório.

## 4. Leitura de continuidade (IA em sessão separada)

- **Consistência:** quem sabe o quê e quando; tempo; motivação.
- **Justiça:** o jogador podia ter percebido? Há mais de uma oportunidade?
- **Linguagem:** a versão simplificada mantém fatos, tom e ambiguidade?
- **Consequência:** a escolha muda algo visível?
- **Final:** é merecido por decisões, não por erro gramatical?

## 5. Teste com jogadores

Meta de 5 pessoas para o episódio-teste antes da Fase 5, e de novo na primeira campanha, incluindo quem não estuda inglês com frequência.

| Pergunta | Sinal de problema |
|---|---|
| O que você acha que aconteceu? | Ninguém entende, ou todos adivinham cedo |
| Quando pensou em parar? | Mesmo ponto em 2 ou mais pessoas |
| Quando sentiu que era uma aula? | Qualquer resposta frequente |
| O dicionário atrapalhou? | Consultas acima de 1 a cada 2 falas |

## 6. Fala livre

| Item | Tipo |
|---|---|
| Marcador secreto ausente do pedido à IA | Garantia testada |
| Cena de revelação sem fala livre | Garantia testada |
| NPC não insinua fato falso | **Taxa medida**, nunca promessa |
| Jogador reconhece que a fala livre pode errar | Pergunta feita só a quem tem IA: no MVP, só o Renato |

## 7. Bloqueios

Não publica com: qualquer erro do validador, segredo no pacote público, recurso sem licença ou ausência da leitura de continuidade registrada.
