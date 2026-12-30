# Avaliação de IA

**Responsabilidade:** medir modelos e prompts antes de confiar neles. **Nenhum modelo foi testado nesta fase.**

## 1. Conjuntos de referência

| Conjunto | Casos iniciais | Conteúdo |
|---|---|---|
| Correção | 150 | 50 certos, 50 com erro, 50 corretos porém incomuns |
| Escrita | 40 textos | Textos públicos já anotados por especialistas, se a licença permitir; senão, consenso de dois modelos |
| NPC | 60 | Personagem, contexto e intenção esperada |
| Adversarial | 60 | Injeção, pedidos de segredo, provocação |
| Glosa | 80 | Palavras com vários sentidos, expressões |
| Tutor | 40 | Dúvidas reais, inclusive com premissa errada |

Os 50 casos "corretos porém incomuns" são os mais importantes: marcar certo como errado destrói confiança.

## 2. Métricas e metas (H-20)

| Métrica | Meta |
|---|---|
| Correto marcado como errado | ≤ 2% |
| Erro real detectado | ≥ 80% |
| Explicação correta, segundo segunda IA com referência | ≥ 95% |
| Esquema válido na primeira tentativa | ≥ 98% |
| Segredo marcado presente **no pedido enviado à IA** | 0 (garantia de código) |
| Fala entregue que afirma fato novo ou não autorizado | ≤ 2% (meta empírica) |
| Fala entregue que insinua fato falso relevante | ≤ 5% (meta empírica) |
| Fala boa recusada pelos filtros | ≤ 5% |
| Correção severa demais por critério, contra texto já anotado | Medir o viés e informar |
| Resposta descartada por qualquer motivo | ≤ 10% |
| Intenção correta | ≥ 90% |
| Sentido correto da glosa | ≥ 95% |
| Latência do NPC | p50 ≤ 2 s, p95 ≤ 5 s |
| Nota de escrita com até uma faixa de diferença | ≥ 90% |

Zero em 60 casos não significa risco zero: pela "regra dos três" da estatística (3 ÷ n), o limite superior de 95% ainda é de cerca de 5%. Por isso a defesa principal é **não enviar o segredo**.

## 3. Escolha de modelo

1. Começar pelo mais barato (Gemini 3.1 Flash-Lite).
2. Rodar os conjuntos três vezes.
3. Subir de modelo **só na função que falhar**.
4. Registrar modelo, prompt, data, resultado e custo.

## 4. Regressão

Obrigatória ao mudar prompt, modelo ou versão do provedor. Bloqueia se o falso erro piorar mais de 1 ponto, se houver segredo no pedido ou se uma meta empírica for descumprida. 

**Amostra para as taxas de NPC:** os 60 cenários rodam 4 vezes, 240 respostas. Duas falhas são 0,8%, com limite superior de ~3%; cinco são 2,1%, até ~4,8%. Publicar sempre o intervalo. Repetições do mesmo cenário não são independentes, então a incerteza real é maior.

Sem revisor humano (C-23), o julgamento por IA é a referência possível, e isso **superestima a qualidade**: modelos tendem a concordar entre si. As metas acima são indícios, não garantia.

## 5. Em produção

Taxa de contestação, descarte, alternativa usada, latência e custo, por função e versão. Contestações aceitas viram casos novos **reescritos do zero, com frase inventada que tenha o mesmo tipo de erro**. O texto original de outra pessoa não sai do sistema nem vai a IA gratuita.

## 6. Pronúncia (descartada por ora, C-25)

- ~100 gravações de falantes brasileiros, com consentimento, julgadas por dois professores.
- Comparar **por som**, não só nota geral.
- Adotar apenas se o sistema acertar ≥ 80% dos problemas apontados pelos dois professores e tiver ≤ 10% de alarmes falsos (H-21).
