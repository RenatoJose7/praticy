# Revisão da Fase 0

**Responsabilidade:** situação real de cada critério de encerramento. **Revisão:** 2026-12-29. Pedido item a item em [traceability.md](traceability.md).

## 1. Situação geral

**Aprovada por você em 29/12/2026**, com os critérios parciais abaixo em aberto.

- **Concluído:** entrega o que a Fase 0 pede, sem lacuna que impeça a etapa seguinte.
- **Parcial:** falta parte que ainda caberia na Fase 0 ou depende de terceiro.
- **Depende de validação posterior:** especificado; só uso, teste ou protótipo confirma. **Não bloqueia** a Fase 1.
- **Pendente:** não feito.

## 2. Critérios

| Critério | Documento | Situação | Motivo e impacto | Quem resolve |
|---|---|---|---|---|
| Visão de produto | [product-vision](../requirements/product-vision.md) | Concluído | — | — |
| PRD da Academy | [academy-prd](../requirements/academy-prd.md) | Concluído | — | — |
| GDD de Stories | [stories-gdd](../requirements/stories-gdd.md) | Concluído | Sem campanha, de propósito | — |
| Learning Engine | [learning-engine-spec](../requirements/learning-engine-spec.md) | Depende de validação posterior | Pesos e limiares são hipótese; podem superestimar ou atrasar domínio | Uso e teste externo |
| Metodologia | [pedagogical-research](../research/pedagogical-research.md) | Depende de validação posterior | 20 estudos com texto completo, outros por resumo. As regras de produto derivadas não foram testadas | Uso; acesso a artigos pagos |
| Estrutura curricular | [curriculum-a1-b1](../requirements/curriculum-a1-b1.md) | **Parcial** | 30 unidades e ponte A2 especificadas; **nenhum professor revisou**. Erros de sequência podem passar | Revisor proficiente |
| Estratégia A1 e B1 | Mesmo documento, seção 4 | Depende de validação posterior | Lotes e medidas definidos; esforço por unidade desconhecido | Piloto |
| Arquitetura | [system-architecture](../architecture/system-architecture.md) | Concluído | Riscos técnicos têm protótipo previsto | Fatia vertical |
| Modelo de dados | [database-model](../architecture/database-model.md) | Concluído | Lógico; sem tabelas, como pedido | Fase 1 |
| Contratos | [api-contracts](../architecture/api-contracts.md), [learning-events](../architecture/learning-events.md) | Concluído | — | Fase 1 |
| Estratégia de IA | [ai-gateway](../architecture/ai-gateway.md) | Depende de validação posterior | Nenhum modelo testado; cota grátis desconhecida | Avaliação; painel da sua conta |
| Segurança | [threat-model](../security/threat-model.md), [ai-security](../security/ai-security.md) | Depende de validação posterior | Controles não testados | Fases 1 e 4 |
| Licenças | [licensing-research](../research/licensing-research.md) | **Parcial** | Pontos marcados [J] | Advogado (P-09) |
| Custos | [cost-estimates](cost-estimates.md) | **Parcial** | Nuvem calculada; arte, revisão, jurídico e trabalho **sem valor** | Propostas e medição |
| Riscos | [risk-register](risk-register.md) | Concluído | 29 riscos | — |
| Testes | [test-strategy](../testing/test-strategy.md) | Concluído | Como estratégia | — |
| Critérios de aceitação | [acceptance-criteria](../requirements/acceptance-criteria.md) | Concluído | Promessas impossíveis removidas | — |
| Roadmap | [implementation-roadmap](implementation-roadmap.md) | Concluído | Sem datas, de propósito | — |
| Decisões | [decision-log](../decisions/decision-log.md) | Concluído | — | — |
| Limitações | Mesmo documento, seção 4 | Concluído | 14 registradas | — |
| Pendências | [pending-decisions](../decisions/pending-decisions.md) | Concluído | 5 em aberto | Você |

Nenhum critério está **pendente**. Três são parciais e nenhum deles impede a Fase 1. Todos importam **antes de abrir a outras pessoas ou vender**.

## 3. O que ainda poderia ser resolvido sem programar

| Lacuna | O que falta | Vale fazer agora? |
|---|---|---|
| Experiência direta com concorrentes | Você usar 2 ou 3 por uma semana | Útil, não bloqueia |
| Revisão do currículo por professor | Contratar ou pedir a alguém | **Recomendado** ao menos no piloto |
| Artigos só por resumo | Acesso de biblioteca universitária | Baixo ganho |
| Cota grátis do Gemini | Olhar o painel | Sim, leva minutos |
| Propostas de arte e revisão | Pedir com as quantidades listadas | Antes da Fase 5 |
| Cláusulas de transferência | Perguntar aos fornecedores | Antes da 1ª conta externa |

## 4. O que só o futuro responde

Se ensina; se diverte; quanto custa produzir uma unidade; se a IA corrige bem; se o celular aguenta; se o motor narrativo cabe em 10 ms de CPU; se vozes sintéticas servem para treinar sons.

## 5. Conclusão

A documentação basta para **decidir** sobre a Fase 1 e para começar a fatia vertical sem improviso. Não basta para afirmar que o produto ensina, que custará zero ou que o currículo está correto.
