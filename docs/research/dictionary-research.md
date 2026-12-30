# Dicionário contextual

**Responsabilidade:** bases lexicais, processamento de texto e estratégia de consulta. **Consulta:** 2026-12-29.

## 1. Ideia central

Quase todo texto do jogo é **autoral e conhecido antes**. Portanto o significado contextual é resolvido **na produção, com revisão**, e não em tempo real:

- Texto autoral: 100% pré-anotado. Consulta local, instantânea e sem IA.
- Texto dinâmico (NPC): dicionário local; IA só se o jogador pedir "neste contexto".

## 2. Bases

| Base | Conteúdo | Licença | Decisão |
|---|---|---|---|
| [Wiktionary via Kaikki/Wiktextract](https://kaikki.org/) | Definições EN, IPA, expressões, parte com tradução PT | CC BY-SA + GFDL | **Principal** para reserva; atribuição e base separada |
| [Open English WordNet](https://github.com/globalwordnet/english-wordnet) | Sentidos e relações | CC BY 4.0 + WordNet | Apoio a sentidos |
| [OpenWordNet-PT](https://github.com/own-pt/openWordnet-PT) | Sentidos em português | CC BY 4.0 | Apoio a glosas PT |
| [CMUdict](https://github.com/cmusphinx/cmudict) | Pronúncia dos EUA | Estilo BSD | **Pronúncia** |
| [CEFR-J](https://github.com/openlanguageprofiles/olp-en-cefrj) | Nível por palavra | Livre com citação | **Nível estimado** |
| [Tatoeba](https://tatoeba.org/en/terms_of_use) | Frases | CC BY 2.0 FR (padrão), por item | Só com curadoria; qualidade irregular |
| dictionaryapi.dev | API gratuita | Dados de terceiros | Rejeitado: dependência externa sem garantia |

**Share-alike.** Dados derivados do Wiktionary ficam em pacote próprio (`lexicon-wiktionary`), com atribuição e licença. As glosas autorais ficam em outro. Misturá-las pode obrigar a abrir o conjunto (validar juridicamente).

O extrato inglês completo tem mais de 1,39 milhão de formas; vamos recortar pelas palavras do conteúdo e pelas mais frequentes.

## 3. Expressões compostas

Este é o ponto difícil. No corpus CoAM, mesmo um modelo de 72B ajustado teve **recall de ~50%** ([arXiv 2412.18151](https://arxiv.org/html/2412.18151v1), preprint). Logo:

1. Léxico de expressões e phrasal verbs, com padrões separáveis (*figure **it** out*).
2. IA propõe expressões que o léxico não achou.
3. **Segunda IA revisa** cada fala sem ver a glosa da primeira; divergência volta (C-23).

## 4. Pré-processamento

```mermaid
flowchart LR
  T[Fala autoral] --> K[Tokenizar e lematizar]
  K --> M[Casar expressões no léxico]
  M --> S[IA propõe sentido e glosa PT]
  S --> R[Revisão cruzada por IA]
  R --> B[Pacote compilado da cena]
```

Formato por token: `{ i, text, lemma, pos, span?, senseId, glossPt, glossEn, level, audio? }`. `span` agrupa os tokens da expressão, inclusive descontínua.

Bibliotecas MIT avaliáveis: [compromise](https://www.npmjs.com/package/compromise) 14.22.1 e [wink-nlp](https://www.npmjs.com/package/wink-nlp) 2.4.0. Como roda na produção, também é possível usar Python/spaCy. Decidir por teste (H-07).

## 5. Ordem da consulta em execução

1. Anotação da cena → 2. Dicionário local → 3. Cache compartilhado de consultas → 4. IA, só por ação explícita e dentro da cota.

- Passar o mouse mostra **só** dados locais, após ~250 ms.
- **Cache compartilhado só para frase escrita por nós.** Fala gerada pela IA pode repetir algo pessoal do jogador, então sua glosa fica só na partida dele. Chave: `id da fala + expressão + idioma + versão do prompt`.
- Sem resposta: "Não encontrei este sentido", com opção de reportar.

## 6. Interação

| Dispositivo | Ação |
|---|---|
| Mouse | Passar: glosa curta. Clicar: painel completo |
| Toque | Um toque seleciona a **expressão inteira**; "ver só esta palavra" no cartão. Sem arrastar, que conflita com rolagem |
| Teclado | Botão **"Explorar palavras"** ou `D`; setas movem entre palavras; `Enter` abre; `Esc` sai e devolve o foco. `D` pode ser desligado e não vale dentro de campo de texto |
| Leitor de tela | Texto lido como frase contínua; "Explorar palavras" separa os termos |

Isso exige **texto em HTML sobre o canvas**, não desenhado no jogo (T-04).

## 7. Regra pedagógica

Consulta gera evento `lookup`, que indica **contato**, não domínio. Glosa em português é o padrão, pois glosas em L1 ensinam mais [A15].
