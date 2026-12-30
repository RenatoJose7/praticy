# Provedores de IA

**Responsabilidade:** modelos, limites, termos e escolha. **Consulta:** 2026-12-29. Preços e limites mudam: reconferir antes de cada fase.

## 1. Gemini API: preços (US$ por 1 milhão de tokens)

Fonte: [página oficial](https://ai.google.dev/gemini-api/docs/pricing). Saída inclui tokens de raciocínio.

| Modelo | Grátis? | Entrada | Saída |
|---|---|---|---|
| Gemini 3.1 Flash-Lite | Sim | 0,25 | 1,50 |
| Gemini 3.5 Flash-Lite | Sim | 0,30 | 2,50 |
| Gemini 3.8 Flash | Sim | 0,75 → **1,50** em 01/01/2027 | 3,75 → **7,50** |
| Gemini Hydrogen (`gemini-4-hydrogen`) | Sim | 1,50 | 7,50 |
| Gemini Helium | Sim | 1,50 | 7,50 |
| Gemini Neon | **Não** | 3,00 | 15,00 |
| Gemini Carbon | **Não** | 4,00 | 20,00 |

## 2. Limites

- Medidos em RPM, TPM e RPD, **por projeto** (não por chave); RPD zera à meia-noite do Pacífico ([fonte](https://ai.google.dev/gemini-api/docs/rate-limits)).
- **A página oficial não publica os números gratuitos dos modelos de texto.** Remete ao painel do AI Studio e avisa que não são garantidos.
- Blogs trazem valores incompatíveis entre si (de 20 a 1.500 requisições por dia). **Não os adotamos.**
- **Ação necessária:** você consultar o painel da sua conta e registrar o valor com data.

## 3. Termos: o achado mais importante

Dos [termos adicionais](https://ai.google.dev/gemini-api/terms), vigentes desde 23/03/2026:

| Tema | Plano gratuito | Plano pago |
|---|---|---|
| Uso do conteúdo | Google usa entradas e saídas para melhorar produtos | Não usa para melhorar produtos |
| Leitura humana | Revisores **podem ler** | Registro temporário para detectar abuso |
| Dados pessoais | Orientação expressa de **não enviar** dados sensíveis, confidenciais ou pessoais | Tratados sob adendo de proteção de dados |
| Usuários no EEE, Suíça e Reino Unido | **Proibido** | Permitido |

Valem nos dois planos:

- 18 anos ou mais, e o aplicativo **não pode ser direcionado nem provavelmente acessado por menores**. Conflito potencial com a presunção do ECA Digital ([privacy-lgpd.md](../security/privacy-lgpd.md)).
- Uso "para fins profissionais ou empresariais, não de consumo", dirigido ao desenvolvedor. A leitura para um produto educacional precisa de confirmação (P-09).
- Brasil está na [lista de regiões](https://ai.google.dev/gemini-api/docs/available-regions).

**Conclusão:** o plano gratuito serve para desenvolvimento com dados fictícios e, com sua ciência, para uso só seu. **Não serve para familiares nem para cadastro público.**

## 4. Alternativas

| Opção | Papel | Observação |
|---|---|---|
| Gemini pago com teto | **Recomendado para usuários reais** | Pré-pago, compra mínima usual de US$ 5 |
| Groq (gpt-oss, Qwen) | Reserva | Tabela consultada: 10 RPM, 100 req/dia, 200 mil tokens/dia por modelo ([fonte](https://console.groq.com/docs/rate-limits)). Termos de dados não analisados |
| Cloudflare Workers AI | Reserva na mesma infraestrutura | 10.000 neurons/dia grátis ([fonte](https://developers.cloudflare.com/workers-ai/platform/pricing/)) |
| Modelo local (Ollama) | **Produção de conteúdo offline** | Sua máquina tem ~15 GB de RAM: só modelos pequenos; qualidade a testar |
| Claude Code (sua assinatura) | Produção e revisão de conteúdo no desenvolvimento | Não é backend do produto |

## 5. Recursos técnicos

- Resposta estruturada por JSON Schema, com suporte a Zod no SDK ([docs](https://ai.google.dev/gemini-api/docs/structured-output)). Garante **forma**, não verdade: sempre validar.
- Áudio e transcrição existem; o gratuito envia voz sob os termos acima. **Não usar.**
- Latência: **não medida**. Metas em [ai-evaluation.md](../testing/ai-evaluation.md).

## 6. Escolha preliminar por tarefa

| Tarefa | Classe | Candidato inicial |
|---|---|---|
| NPC, glosa contextual | Leve | 3.1 ou 3.5 Flash-Lite |
| Tutor, correção de escrita | Leve e, se insuficiente, média | Flash-Lite → Hydrogen |
| Produção de conteúdo (offline) | Forte | O melhor disponível, com segunda IA independente (C-23) |

A escolha só fica definitiva após o conjunto de avaliação. Correção gramatical tem risco conhecido: LLMs tendem a **reescrever demais**, embora edições mínimas sejam mais úteis ao aluno ([arXiv 2401.07702](https://arxiv.org/pdf/2401.07702); texto lido em [A50]).
