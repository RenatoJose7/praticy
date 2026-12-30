# Motor de jogo e produção visual

**Responsabilidade:** escolha da tecnologia do cliente de Stories e do pipeline de arte. **Consulta:** 2026-12-29.

## 1. O que o jogo exige

Exploração top-down simples, cenas ilustradas, muito diálogo, luz e atmosfera, celular modesto, texto selecionável e acessível. **Não exige** física complexa, combate nem 3D.

## 2. Comparação

| Opção | A favor | Contra | Decisão |
|---|---|---|---|
| **Phaser 4** (4.3.0, [10/12/2026](https://phaser.io/download/stable), MIT) | Tilemap, luz, filtros, áudio e entrada prontos; TypeScript | Estável só desde [10/04/2026](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md): menos exemplos e plugins | **Recomendado** |
| Phaser 3 | Muito material | O próprio projeto diz [não haver motivo](https://phaser.io/news/2026/05/phaser-3-vs-phaser-4) para começar nele; migração futura | Rejeitado |
| PixiJS | Render leve | Faltam cenas, tilemap e entrada: teríamos de construir | Plano B |
| Só DOM/CSS | Acessível e leve | Exploração, luz e animação ficam limitadas | Rejeitado para exploração, usado na interface |
| Godot exportado para web | Editor completo | Interface web e texto selecionável mais difíceis; outro ecossistema. Tamanho e desempenho **não medidos** | Rejeitado |

**Mudanças do Phaser 4** ([guia](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/MIGRATION-GUIDE.md)): renderizador WebGL refeito, máscaras e efeitos viram filtros, Canvas obsoleto. Tutoriais de Phaser 3 com efeitos visuais não servem diretamente.

## 3. Decisão estrutural: dois planos

```
┌─ HTML (React): diálogos, dicionário, documentos, menus, legendas ─┐
└─ Canvas (Phaser): mapa, personagens, luz, animações ──────────────┘
```

Texto em canvas não é selecionável nem lido por leitor de tela. Como o dicionário é prioritário, **nenhum texto a ser lido fica no canvas** (T-04). A comunicação entre os planos é por eventos tipados.

## 4. Metas de desempenho (hipóteses, medir na fatia vertical)

Peso e memória: [mobile-experience.md](../design/mobile-experience.md), seção 3.

| Métrica | Meta |
|---|---|
| Quadros | ≥ 30 fps em celular modesto, 60 em desktop |
| Falta de WebGL | Modo "cena ilustrada + texto" mantém a história jogável |

## 5. Pipeline de arte

```mermaid
flowchart LR
  B[Direção visual] --> P[Paleta e guia] --> S[Sprites e cenas] --> A[Atlas] --> V[Validador: tamanho, paleta, licença] --> E[Publicação]
```

| Ferramenta | Uso | Custo e licença |
|---|---|---|
| [Tiled](https://www.mapeditor.org/) | Mapas | Gratuito, open source; formato suportado pelo Phaser |
| [LDtk](https://ldtk.io/) | Alternativa de mapas | Gratuito, open source |
| [Aseprite](https://www.aseprite.org/faq/) | Pixel art | A partir de US$ 19,99; permite arte comercial |
| [Kenney](https://kenney.nl/support) | Protótipos | CC0, uso comercial |
| OpenGameArt | Pontual | Licença **por item** |
| LPC | Personagens | CC BY-SA, GPL e outras, conforme a peça: **evitar** no produto final |
| Geração por IA | Rascunho e fundos | Ver riscos abaixo |

**IA na arte:** modelos genéricos costumam errar a grade de pixels e variar o personagem entre imagens. Trate a saída como **rascunho a ser redesenhado**. A proteção autoral desse material no Brasil **não foi esclarecida** nesta pesquisa.

## 6. O gargalo é arte, não código

Para conter o custo da primeira campanha:

- 3 a 5 ambientes reutilizados com mudança de luz e estado;
- 4 a 6 personagens, retratos com 4 a 6 expressões;
- caminhada em 4 direções; poucas animações exclusivas;
- cenas em primeira pessoa como imagem fixa com camadas e luz animada.
