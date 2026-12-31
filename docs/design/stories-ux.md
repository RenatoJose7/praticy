# Experiência do Stories

**Responsabilidade:** telas e interação no jogo. Mecânicas no [GDD](../requirements/stories-gdd.md).

## 1. Telas

Catálogo → Detalhe da campanha → Jogo → Caderno → Configurações.

**Catálogo como está no código (31/12/2026, `catalog.tsx`, `carousel.tsx`, `filters.tsx`):** cartões lado a lado, em páginas que deslizam na horizontal: 4 no computador (a partir de 1280 px), 2 no tablet e 1 no celular, com a próxima aparecendo na beirada. Passa no dedo ou nas setas, que somem quando cabe tudo. Filtros de tema, nível (A1 a B1) e situação ficam sempre à vista, mesmo sem história em alguma opção (pedido do Renato); tema novo em uma história entra sozinho.

O detalhe mostra premissa, duração, nível, gêneros e avisos genéricos. **Não mostra** número de finais descobertos, porcentagem de segredos nem nomes de capítulos futuros.

## 2. Camadas

| Camada | Tecnologia | Conteúdo |
|---|---|---|
| Cena | Canvas (Phaser) | Mapa, personagens, retrato, clima |
| Texto | HTML | Falas, escolhas, dicionário, entrada |
| Sistema | HTML | Menu, legendas, conexão |

## 3. Diálogo

```
┌─────────────────────────────────────────────┐
│              [ cena ou retrato ]            │
│                                             │
│ CLERK                                 ▶ 0,8×│
│ I couldn't ⟦figure out⟧ who left it here.   │
│                                             │
│ ┌ figure out · phrasal verb ───────────────┐│
│ │ descobrir, entender                      ││
│ │ ▶ ouvir   + vocabulário   ver mais       ││
│ └──────────────────────────────────────────┘│
│                                             │
│ › Who else has a key?                       │
│ › I'll come back later.                     │
│ [ Diga com suas palavras…           🎤 ➤ ]  │
└─────────────────────────────────────────────┘
```

- Texto aparece por frase; um toque mostra tudo. Efeito de digitação é opcional.
- Expressão é selecionada **inteira** ao tocar em qualquer palavra.
- O cartão não cobre a frase consultada.
- A história rola dentro da própria caixa; cena, lugares e opções ficam no lugar. Cena nova começa do alto e resposta nova vem à vista sozinha.
- Voz: aparece a transcrição **editável** antes do envio.
- Antes de ação importante vinda de texto livre, a própria cena confirma: "So you want me to call him?"

## 4. Explorar

- Teclado, toque no destino ou controle direcional virtual.
- Objetos interativos alcançáveis por Tab, em lista equivalente para leitor de tela.
- Nenhum desafio depende de precisão ou reflexo.

## 5. Caderno

Fatos descobertos, pessoas e falas ouvidas, **na forma em que o jogador os recebeu**. Contradições não são apontadas; perceber é parte do jogo. No modo de apoio, o caderno pode simplificar a linguagem, sem acrescentar conclusões.

## 6. Correção

| Modo | Durante a cena | Depois |
|---|---|---|
| Imersivo (padrão) | Sinal discreto | Resumo ao fim do capítulo |
| Equilibrado | Nota curta e alternativa natural | Resumo |
| Intensivo | Explicação, estrutura e exemplos em painel | Resumo detalhado |

São os nomes do [GDD](../requirements/stories-gdd.md) e do campo `correction_mode` (`immersive`, `balanced`, `intensive`). "Ver só na Academy" é uma opção do Imersivo, não um quarto modo.

O NPC nunca vira professor.

## 7. Espera e falha

| Tempo | O que o jogador vê |
|---|---|
| 0 a 1 s | Animação do personagem pensando |
| 1 a 6 s | Gesto ou fala curta escrita ("Hmm...") |
| > 6 s | Fala alternativa da cena, sem aviso de erro |
| IA indisponível por qualquer motivo | Campo livre dá lugar a opções escritas. A cena não explica; o menu mostra o motivo |
| Sem rede | "Tentando reconectar". A escolha fica marcada como não enviada |
| Partida aberta em outro aparelho | "A história continuou em outro aparelho", e carrega o ponto atual |

## 8. Ponte com a Academy

Ao fim da sessão, não da cena: "Duas construções desta sessão foram para a sua revisão." Sem citar trechos que revelem a história a quem olhar a tela.
