# Tecnologias de fala

**Responsabilidade:** STT, TTS e avaliação de pronúncia. **Consulta:** 2026-12-29.

## 1. Speech-to-Text

| Opção | Custo | Privacidade | Observação |
|---|---|---|---|
| **Whisper no navegador** ([Transformers.js](https://huggingface.co/docs/transformers.js/guides/webgpu)) | Zero por uso | **Áudio não sai do dispositivo** | Modelo base: ~77 MB (WASM 8-bit) a ~206 MB (WebGPU), segundo [tutorial da Remotion](https://www.remotion.dev/docs/whisper-webgpu.md) (fonte secundária). Pesado em celular |
| Web Speech API | Zero | Em alguns navegadores o áudio vai para servidor do fornecedor; `processLocally` exige processamento local ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)) | **Não é Baseline**: falta em navegadores muito usados |
| Gemini Transcribe 1 | ~US$ 0,0032/min ([preços](https://ai.google.dev/gemini-api/docs/pricing)); grátis: 30 RPM e 300 req/dia ([limites](https://ai.google.dev/gemini-api/docs/rate-limits)) | No plano gratuito, o áudio pode ser usado pelo Google | Só com plano pago e consentimento |
| Groq Whisper | A tabela consultada mostra 10 RPM e 100 req/dia ([limites](https://console.groq.com/docs/rate-limits)) | Terceiro | Reserva, não base |

**Qualidade com sotaque.** Há evidência de erro maior com não nativos, variando por L1 e proficiência ([Cambridge](https://www.repository.cam.ac.uk/items/b1b02204-7d9e-4f90-95f3-07619329bf35), só resumo). **Não encontrei medição para brasileiros falando inglês.** Precisa de teste próprio.

Efeito perverso: o Whisper tende a "consertar" a fala. O aluno erra e o texto sai certo. Por isso STT mede **conteúdo dito**, nunca pronúncia.

## 2. Text-to-Speech

| Opção | Licença e custo | Uso |
|---|---|---|
| **Kokoro-82M** | Pesos [Apache 2.0](https://huggingface.co/hexgrad/Kokoro-82M); depende de espeak-ng (GPLv3) para fonemas | **Recomendado** para gerar áudio antecipadamente na máquina local |
| kokoro-js 1.2.1 | Apache 2.0 | Fala dinâmica no navegador em máquinas capazes (testar) |
| Piper (OHF) | Motor [GPL-3.0+](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md); **o projeto não concede licença sobre as vozes** | Reserva; só vozes da [lista comercial](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md) |
| XTTS-v2 | [Coqui Public Model License](https://huggingface.co/coqui/XTTS-v2) | **Rejeitado** (licença restritiva) |
| Gemini 3.8 Flash-Lite TTS | US$ 0,003/10 s a partir de 01/01/2027 (~US$ 1,08/h) | Alternativa paga de baixo custo |
| API de pronúncia da ELSA | US$ 0,008 (texto lido) a US$ 0,02 (fala livre) por 15 s no plano padrão ([preços](https://elsaspeak.com/en/elsa-api/)) | Não contratar (C-25); referência de custo |
| ElevenLabs | Licença comercial listada nos planos pagos, não no gratuito ([preços](https://elevenlabs.io/pricing)) | Vozes principais, se houver aprovação financeira |
| speechSynthesis do navegador | Zero | Último recurso; voz varia por dispositivo |

## 3. Pronúncia

| Opção | Oferece | Problema |
|---|---|---|
| Azure Pronunciation Assessment | Fonema, sílaba, palavra, fluência; prosódia **só em en-US** ([docs](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment)) | A Microsoft declara correlação [>0,5](https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/pronunciation-assessment/characteristics-and-limitations-pronunciation-assessment) com juízes e recomenda avaliação própria. STT a US$ 1,00/h e recursos adicionais a US$ 0,30/h ([API de preços](https://prices.azure.com/api/retail/prices), eastus). **Não confirmei** se a cota de 5 h grátis cobre avaliação de pronúncia |
| Alinhamento forçado + GOP (Kaldi etc.) | Fonema, local | Em um estudo com crianças coreanas, GOP **não** se associou ao julgamento humano (só resumo) |
| LLM multimodal com áudio | Comentário livre | Sem validação suficiente; risco de inventar |

## 4. Recomendação

**Fase inicial, sem nota de pronúncia:**

1. Ouvir modelo → gravar → **comparar lado a lado** (ouvir a si mesmo após o modelo).
2. Forma de onda e contorno de altura como apoio visual, sem julgamento (H-06).
3. STT local responde apenas: "o sistema entendeu X". Rótulo: *compreensão pelo sistema, não qualidade da pronúncia*.
4. Medidas honestas de fluência: duração, palavras por minuto, pausas longas.
5. Autoavaliação guiada por critérios (final de palavra, sílaba tônica).
6. Treino de **percepção** de pares mínimos com **pelo menos 4 vozes** e resposta imediata. Tem boa evidência em percepção [A40] e a correção é objetiva. Falta provar que vozes sintéticas servem tão bem quanto humanas (H-24).

**Estados do reconhecimento local:** `pronto` · `baixando` (só após aceite, mostrando o tamanho) · `sem suporte` · `sem permissão` · `falhou`. Nos três últimos, o microfone some, o campo de texto fica e o exercício vale como escrita, **não** como fala.

**Fase posterior:** testar o Azure com ~100 gravações julgadas por professor. Só adotar se a concordância for útil por som específico (critério em [ai-evaluation.md](../testing/ai-evaluation.md)).

## 5. Limitações

- Ritmo e entonação não terão avaliação confiável na primeira versão.
- Celulares modestos podem não rodar o Whisper. O exercício continua com gravação e autoavaliação.
- Gravações ficam no dispositivo por padrão.
