# Acessibilidade

**Responsabilidade:** requisitos e verificação. Meta: WCAG 2.2 nível AA nas telas em HTML (NFR-13). O canvas não é acessível por si; por isso tudo que ele comunica tem equivalente em HTML.

## 1. Requisitos

| Tema | Exigência |
|---|---|
| Teclado | Toda função, com foco visível e ordem lógica. Dicionário: botão "Explorar palavras" (ou `D`, que pode ser desligado), setas entre palavras, Enter abre, Esc sai e devolve o foco. O texto conta como **uma** parada de Tab |
| Leitor de tela | Falas em região `aria-live="polite"`, com nome de quem fala |
| Idioma | `lang="en"` no conteúdo e `lang="pt-BR"` no apoio; sem isso a pronúncia sai errada |
| Alvos | 44 px como meta (mínimo AA: 24 px) |
| Áudio | Transcrição sempre; legenda com quem fala e sons relevantes |
| Cor | Nunca o único sinal; filtros e formas distintas no jogo |
| Texto | Ampliação a 200% sem perda; fonte, espaçamento e contraste ajustáveis |
| Movimento | Opção de reduzir; sem piscar acima de 3 vezes por segundo |
| Tempo | Sem limite obrigatório. Avaliação cronometrada tem ajuste |
| Fala | Sempre há caminho por texto; nenhum progresso exige microfone |
| Audição | Quem não ouve usa transcrição; objetivos de escuta ficam "não avaliados", sem bloquear |

## 2. Texto tocável por palavra

Transformar cada palavra em botão cansa quem usa leitor de tela. Solução: a frase é lida inteira, e um comando "explorar palavras" ativa a navegação por token. No toque, uma palavra curta tem área ampliada sem sobrepor a vizinha.

## 3. Jogo

- Lista textual de objetos e saídas em cada mapa.
- Descrição da cena, **sem revelar** o que o jogador ainda não percebeu.
- Pistas visuais e sonoras têm versão em texto com o mesmo grau de sutileza.

Este último ponto é o mais difícil: uma descrição pode entregar a pista. A descrição passa por revisão narrativa.

## 4. Verificação

| Método | Quando |
|---|---|
| axe automático nas telas principais | Toda entrega |
| Só teclado | Cada tela nova |
| NVDA + Firefox, VoiceOver + Safari, TalkBack + Chrome | Antes de cada marco |
| Pessoa com deficiência usando de fato | Antes da abertura pública |

Ferramenta automática encontra só parte dos problemas; aprovação nela não significa conformidade.
