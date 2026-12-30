# Direção de áudio

**Responsabilidade:** voz, música e efeitos. Tecnologia em [speech-technology.md](../research/speech-technology.md).

## 1. Voz

| Conteúdo | Origem | Revisão |
|---|---|---|
| Aulas | Kokoro, pré-gerado | Transcrição automática de 100%; você ouve amostra de 20% |
| Avaliações | Kokoro, pré-gerado | Só transcrição automática ou outra pessoa: se você ouvir, o item deixa de ser inédito |
| Falas escritas do jogo | Kokoro, pré-gerado | Transcrição automática, sem escuta sua (spoiler) |
| Falas dinâmicas | Sem voz no início | — |
| Vocabulário | Kokoro | Amostra e relatos |

Voz sintética é modelo **aceitável, não ideal**: entonação expressiva é limitada. Para objetivos de escuta natural, complementar com gravações humanas de licença livre. Avaliar atores só após a validação.

## 2. Variedade

- Base: inglês americano geral, com exposição gradual a outros sotaques a partir do B1.
- Uma voz fixa por personagem.
- Velocidade natural como padrão. Reduzir a 0,8× é recurso de apoio, registrado como ajuda.
- Escuta de avaliação não usa a mesma voz da aula.

## 3. Música e efeitos

- No episódio-teste, a música é nossa, gerada por código (T-46), e muda de volume e abafamento conforme a cena.
- Efeitos e ambiente também são gerados por código (`packages/ui/src/sound.ts`). Tudo segue "Tocar áudio" da conta.
- Aula: acerto, erro, resposta incerta e chegada da correção da IA têm som próprio, sempre junto do texto. O de erro é grave e macio, nunca uma buzina.
- História: chuva e zumbido do prédio em todas as cenas, e uma trilha calma nas que não têm música. São **iguais em todas**, para não denunciar nada.
- Origem do restante: CC0 ou CC BY, com crédito, ou encomenda. Nada com restrição não comercial.
- Música baixa sob diálogo (redução automática de ~12 dB).
- Volumes separados: voz, música, efeitos, ambiente.
- Som que contém pista tem legenda equivalente.
- Volumes, silêncios e temas musicais não devem denunciar um segredo antes da hora.

## 4. Técnica

Opus 32 kbps mono para voz, com AAC onde necessário. Normalização em torno de −16 LUFS. Nome por hash do texto + voz + versão: só se gera de novo o que mudou.

**Estimativa:** campanha com 900 falas de ~4 s resulta em ~1 h e ~14 MB.
