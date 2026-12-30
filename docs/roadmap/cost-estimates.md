# Estimativa de custos

**Responsabilidade:** premissas, fórmulas e cenários. Preços consultados em 2026-12-29, em dólar, sem impostos nem câmbio. Fontes em [ai-providers.md](../research/ai-providers.md) e [infrastructure-research.md](../research/infrastructure-research.md). **Nenhum serviço foi contratado.**

## 1. Resumo

| Situação | R$ 0 por mês? |
|---|---|
| Você, sozinho | **Provável, não garantido.** Depende da cota do Gemini (não publicada) e de os planos grátis não mudarem |
| Outras pessoas, sem IA | Provável até ~16 usuários médios por um ano |
| Outras pessoas, com IA | **Não.** A IA precisa ser paga, por privacidade: ~US$ 0,45 por usuário médio |

**MVP (C-34, 29/12/2026):** correção de textos pela OpenAI, só na sua conta, com crédito pré-pago. Com `gpt-6-luna`, um texto curto usou cerca de 440 tokens de entrada e 95 de saída: perto de US$ 0,0001, ou cerca de 10.000 textos por dólar. O teto é de 40 por dia, menos de US$ 0,05 mesmo com textos no tamanho máximo. As tabelas com IA mostram o caso de um dia pagar.

**Gratuito não é garantia.** Todo fornecedor pode reduzir o plano. Os totais abaixo são de **nuvem**; arte, revisão, jurídico e trabalho estão na seção 9, sem valor.

## 2. Premissas (hipóteses)

| Perfil | Dias/mês | Por dia: tutor / escrita / NPC / glosa | Pedidos/mês |
|---|---|---|---|
| Leve | 12 | 2 / 0,3 / 5 / 1 | ~100 |
| Médio | 22 | 6 / 1 / 12 / 3 | 484 |
| Intenso | 30 | 15 / 2 / 40 / 8 | 1.950 |

Tokens por pedido (entrada/saída): tutor 2.000/350; escrita 1.800/700; NPC 2.500/250; glosa 400/150. Tokens de raciocínio, se ativados, aumentam a saída.

| Preço por milhão | Entrada | Saída |
|---|---|---|
| Gemini 3.1 Flash-Lite | 0,25 | 1,50 |
| Gemini 3.5 Flash-Lite | 0,30 | 2,50 |
| Gemini Hydrogen | 1,50 | 7,50 |

## 3. Fórmulas

```
IA        = usuários × dias × Σ(pedidos_f × (entrada_f × Pe + saída_f × Ps)) / 1.000.000
Banco     = usuários × eventos/mês × meses × 700 bytes × 1,5
            (eventos/mês: 480 leve, 1.980 médio, 6.000 intenso;
             1,5 = respostas, diálogos e registros, hipótese)
Disco extra acima de 8 GB = US$ 0,125 por GB/mês
Áudio     = horas × 14,4 MB            (Opus 32 kbps)
Tráfego   = usuários × MB/mês          (60 leve, 200 médio, 500 intenso)
```

## 4. IA por mês (US$)

**Gemini 3.1 Flash-Lite**

| Usuários | Leve | Médio | Intenso |
|---|---|---|---|
| 1 | 0,09 | 0,45 | 1,83 |
| 5 | 0,47 | 2,27 | 9,15 |
| 20 | 1,88 | 9,07 | 36,59 |
| 100 | 9,39 | 45,38 | 182,93 |
| 1.000 | 93,90 | 453,75 | 1.829,25 |

| Uso médio, outros modelos | 1 | 5 | 20 | 100 | 1.000 |
|---|---|---|---|---|---|
| 3.5 Flash-Lite | 0,64 | 3,20 | 12,81 | 64,07 | 640,75 |
| Hydrogen | 2,52 | 12,58 | 50,32 | 251,62 | 2.516,25 |

## 5. Volume

| Uso médio | 1 | 5 | 20 | 100 | 1.000 |
|---|---|---|---|---|---|
| Pedidos de IA/mês | 484 | 2.420 | 9.680 | 48.400 | 484.000 |
| Tokens entrada / saída (milhões) | 1,0 / 0,14 | 5,0 / 0,7 | 19,8 / 2,8 | 99 / 13,8 | 990 / 138 |
| Tráfego de mídia (GB/mês) | 0,2 | 1 | 4 | 20 | 200 |
| Banco após 1 ano (MB) | 25 | 125 | 499 | 2.495 | 24.950 |
| E-mails/mês (2 por usuário) | 2 | 10 | 40 | 200 | 2.000 |

O áudio de todo o conteúdo A1 + B1 e de duas campanhas deve caber em 10 GB (até ~690 h em Opus).

## 6. Total mensal (US$, com 3.1 Flash-Lite)

| Usuários | Leve | Médio | Intenso | Infraestrutura incluída |
|---|---|---|---|---|
| 1 | 0,09 | 0,45 | 1,83 | Planos grátis |
| 5 | 0,47 | 2,27 | 9,15 | Planos grátis |
| 20 | 1,88 | 9,07 | 61,59 | Grátis; no intenso, Supabase Pro (US$ 25) |
| 100 | 39,39 | 75,38 | 212,93 | Supabase Pro + Workers (US$ 5) |
| 1.000 | 123,90 | 485,87 | 1.867,70 | Os mesmos + disco adicional |

No uso médio com 20 pessoas, o banco passa do limite grátis perto do 10º mês; daí em diante some US$ 25 por mês.

Não incluído nos totais: tudo o que a seção 9 lista, impostos e câmbio. O Gemini costuma exigir pré-pagamento mínimo de US$ 5, portanto o primeiro desembolso supera o consumo mensal de 1 usuário.

### Mesmos cenários no MVP, sem IA para outras pessoas (US$)

| Usuários médios | Total | Primeiro limite que estoura | Quando |
|---|---|---|---|
| 1 | 0 | Cota do Gemini (desconhecida) | A verificar no painel |
| 5 | 0 | Nenhum previsto no primeiro ano | — |
| 20 | 0, depois 25 | Banco: ~42 MB por mês | **~10 meses** |
| 100 | 25 a 30 | Banco: ~208 MB por mês | **~2 meses** |
| 1.000 | 30 + disco | Banco em ~6 dias; e-mail se houver mais de 100 envios por dia | Imediato |

## 7. O que muda o resultado

| Fator | Efeito |
|---|---|
| NPC representa a maior parte dos pedidos | Limitar falas livres por cena é a alavanca principal |
| Modelo mais caro só onde for preciso | Evita multiplicar o custo por ~5,5 |
| Glosas prontas | Quase zeram pedidos do dicionário |
| Compactar eventos | Só ajuda após 12 meses de uso |

**Contra surpresa:** teto mensal rígido, alertas em 50% e 80%, corte em 100% (NFR-15).

## 8. Plano grátis do Gemini

Limite diário **desconhecido**. Um uso médio faz 22 pedidos por dia; o intenso, 65. Depois de ver o painel:

`usuários possíveis = 0,8 × limite diário ÷ 22`

Exemplo **apenas aritmético**: um limite de 200 daria 7 usuários, mas os termos ainda impediriam dados de terceiros.

Com IA paga, o rateio entre pessoas segue o [AI Gateway, seção 7](../architecture/ai-gateway.md).

## 9. Serviço por serviço

| Item | Grátis | Pago | Fonte (29/12/2026) | Confirmar na conta |
|---|---|---|---|---|
| Hospedagem | 100 mil req/dia, 10 ms de CPU; estáticos ilimitados | US$ 5/mês | [Workers](https://developers.cloudflare.com/workers/platform/pricing/) | CPU real por rota |
| Banco e autenticação | 500 MB, 50 mil usuários/mês; pausa em 1 semana; sem backup | US$ 25/mês, 8 GB, backup de 7 dias | [Supabase](https://supabase.com/pricing) | Projetos ativos já usados |
| Arquivos e transferência | 10 GB, saída gratuita | US$ 0,0185/GB em 2027 | [R2](https://developers.cloudflare.com/r2/pricing/) | Se exige cartão |
| IA | Não publica o limite | Tabela da seção 2 | [Gemini](https://ai.google.dev/gemini-api/docs/pricing) | **Limite diário**; teto de gasto |
| Áudio | Kokoro local | — | [Licenças](../research/licensing-research.md) | — |
| E-mail | 100/dia, 3.000/mês | US$ 20/mês | [Resend](https://resend.com/docs/knowledge-base/account-quotas-and-limits) | Domínio verificado |
| Monitoramento | 5.000 erros/mês | Não usado | [Sentry](https://sentry.io/pricing/) | — |
| CI e backup agendado | Grátis em repositório público | — | [GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | — |
| Endereço | Subdomínio da Mireva: sem domínio novo | Domínio `.br` novo: ~R$ 40/ano [FS] | Notícia de 14/10/2026 citando o NIC.br; página oficial não abriu | Onde fica o DNS |

### Não orçado (**fora de todos os totais**)

| Item | Quantidade para pedir proposta | Como obter o preço |
|---|---|---|
| Revisão pedagógica | Piloto: 4 unidades + 4 minimódulos, ~280 atividades; total: ~1.800 | 2 ou 3 professores, mesmo pacote de amostra |
| Arte | 3 a 5 ambientes, 4 a 6 personagens com 4 a 6 expressões | 3 artistas, com guia visual e uma cena-teste |
| Voz humana | ~1 h final por campanha | Atores ou estúdio, com direito de uso escrito |
| Jurídico | Perguntas de P-09 | Consulta única de escopo fechado |
| Atendimento | Medir relatos por 100 usuários | Horas × valor da hora |
| Manutenção | Medir horas por mês após a fatia | Horas × valor da hora |
| Seu tempo de produção | Medir no piloto | Horas por unidade × unidades restantes |

Não há preço confiável público para esses itens; inventar um valor esconderia o maior custo do projeto.

## 10. Viabilidade

| Uso | Avaliação | Condição |
|---|---|---|
| **Pessoal** | Viável em nuvem | Cota do Gemini ≥ ~28 pedidos/dia (22 de uso médio ÷ 0,8), ou aceitar dias sem IA |
| **Familiar (2 a 5)** | Viável **sem IA**; com IA, poucos dólares por mês | Pagar IA, ou aceitar tutor e escrita sem correção automática |
| **Pequeno grupo (até ~20)** | Viável por cerca de 10 meses no grátis; depois US$ 25/mês | Backup próprio, política de privacidade, seu tempo de suporte |
| **Crescimento (100+)** | Só com receita ou orçamento fixo | US$ 30 a 75/mês em nuvem, mais os itens não orçados |
