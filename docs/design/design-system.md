# Design system

**Responsabilidade:** tokens, componentes e tom visual compartilhados. Proposta inicial; será refinada com telas reais.

## 1. Direção

**Revisão de 29/12/2026, a pedido do Renato:** estética próxima da do Duolingo. Fundo branco, cantos bem arredondados, fonte arredondada, botões com volume que afundam ao clicar. A identidade é nossa: azul e amarelo, sem usar cor, personagem, ícone ou fonte da marca deles.

- **Personagem:** corpo preto fosco em 3D, olhos ovais, mãos e pés soltos e um topete em forma de apóstrofo (o de "I've"). Desenho próprio, feito por código em `tools/art/` e gerado com `pnpm art`; as referências do Renato serviram só de estilo. Tem duas poses: com o balão (entrada) e com o lápis (cadastro e telas vazias). É decorativo e não é lido por leitor de tela.
- **Reações do personagem:** segue o mouse e o texto com os olhos; tapa os olhos na senha e espia se ela estiver à mostra; pula enquanto envia ou ao ser clicado; balança a cabeça no erro. Só se mexe durante a interação e por 4,5 s depois. Com movimento reduzido no sistema, muda de pose sem animar.
- **Entrada e cadastro:** cartão branco sobre uma paisagem de pontinhos azul e amarela, também gerada por código. A frase em inglês fica no balão do personagem. No celular, a paisagem vira uma faixa no topo.
- **Marcação de texto:** o mesmo sublinhado pontilhado indica trecho consultável na Academy e no Stories.
- O visual é leve, mas o texto continua adulto: sem confete, vidas, pressão por sequência nem números de vaidade.

### Referências consultadas (2026-12-29, páginas públicas; não usei os produtos)

| Fonte | O que aproveitar |
|---|---|
| [GOV.UK, páginas de pergunta](https://design-system.service.gov.uk/patterns/question-pages/) | Uma pergunta por tela: ajuda a focar. Vale para exercício, nivelamento e avaliação |
| [Linear, método](https://linear.app/method/introduction) e [redesenho](https://linear.app/now/how-we-redesigned-the-linear-ui) | Menos ruído na navegação, densidade com hierarquia, simples antes de poderoso |
| [Things](https://culturedcode.com/things/) | "Hoje" como tela central |
| [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/accessibility) | Candidato para menus e diálogos com teclado e leitor de tela já tratados; decidir na Fase 1 |

São princípios, não estilo a copiar.

## 2. Cores

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `bg` | `#FFFFFF` | `#131C26` | Fundo |
| `surface` | `#FFFFFF` | `#1A2632` | Cartões e campos |
| `tint` | `#E8F1FF` | `#203650` | Item atual, destaque suave |
| `text` | `#22303C` | `#EDF3F8` | Texto |
| `text-secondary` | `#566573` | `#ADBCCB` | Apoio |
| `primary` | `#1A63E0` | `#7DB2FF` | Ação, foco, texto consultável |
| `primary-edge` | `#1148A8` | `#4379C9` | Base do botão principal |
| `success` | `#1C7A3E` | `#7FD59B` | Correto |
| `warning` | `#8A5200` | `#F0BC66` | Pouco natural, incerto |
| `error` | `#C42B2B` | `#FF9C94` | Erro |
| `border` | `#7F8D9A` | `#7B8C9D` | Contorno de campo |
| `line` | `#DDE5EC` | `#34465A` | Contorno de cartão e botão secundário (decorativo) |
| `sun` | `#F7BE2E` | `#F7BE2E` | Amarelo da paisagem: XP, etapa, dia com estudo e ícone da tela atual. Nunca em texto |
| `sun-ink` | `#4A3200` | `#4A3200` | Texto e traço sobre `sun` |
| `page` | `#F3F7FD` | `#131C26` | Fundo da tela Hoje, para os cartões aparecerem |

**Contraste calculado** nos dois temas, sobre `bg`, `surface` e `tint`: texto com no mínimo 4,7:1; contorno de campo, 3,3:1 sobre `bg` e `surface`. Texto do botão principal: no mínimo 5,3:1. Limites da WCAG AA: 4,5:1 e 3:1.

## 3. Tipografia

| Papel | Requisito | Candidatas (OFL, confirmar licença ao baixar) |
|---|---|---|
| Interface | Legível em 14 px, I/l/1 distintos | **Nunito** (em uso, OFL 1.1), títulos em 800 |
| Leitura em inglês | Conforto em texto longo, símbolos IPA | Source Serif 4, Literata |
| Títulos no jogo | Pixel, só em tamanho grande | A definir com a arte |

Corpo de 16 px no mínimo; leitura em 18 px, até 68 caracteres por linha. Fonte pixel **nunca** em diálogo.

## 4. Espaço, forma e movimento

- Escala de 4 px: 4, 8, 12, 16, 24, 32, 48.
- Raio: 14 px em controles, 24 px em cartões e balões.
- Contorno de 2 px. Sem sombra difusa: o botão tem uma base sólida de 4 px e desce sobre ela ao ser apertado.
- Movimento de 120 a 200 ms, só para mostrar relação ou mudança. Respeita `prefers-reduced-motion`.

## 5. Componentes iniciais

`Button`, `TextField`, `Choice`, `AnnotatedText`, `GlossCard`, `FeedbackNote`, `AudioControl`, `SessionBlock`, `EvidenceRow`, `ConfidenceRange`, `Notice`, `Dialog`, `Tabs`.

Os específicos do domínio (`AnnotatedText`, `GlossCard`, `FeedbackNote`, `ConfidenceRange`) concentram o esforço. Os genéricos usam primitivas acessíveis prontas, avaliadas na Fase 1.

`ConfidenceRange` mostra intervalo, nunca ponto, para não sugerir precisão inexistente.

## 6. Tema

**Claro por padrão**, com escolha manual de escuro ou igual ao sistema. As telas do Stories seguem o mesmo tema; a moldura escura fica só para dentro do episódio.
