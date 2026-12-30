# Documentação

**Situação:** Fase 0 aprovada em 29/12/2026, com três critérios parciais ([situação real](roadmap/phase-0-review.md)). Fase 1 construída e testada só no computador local; falta publicar ([o que falta](roadmap/implementation-roadmap.md)).

## Comece por aqui

1. [Situação da Fase 0](roadmap/phase-0-review.md)
2. [Decisões pendentes](decisions/pending-decisions.md)
3. [Visão de produto](requirements/product-vision.md)
4. [Roadmap](roadmap/implementation-roadmap.md)
5. [Riscos](roadmap/risk-register.md)

## Índice

| Área | Documentos |
|---|---|
| **Pesquisa** | [Fontes acadêmicas](research/academic-sources.md) · [Pedagogia](research/pedagogical-research.md) · [Concorrentes](research/educational-benchmark.md) · [Estrutura curricular](research/curriculum-research.md) · [Fala](research/speech-technology.md) · [Dicionário](research/dictionary-research.md) · [Motor de jogo](research/game-engine-research.md) · [Sistemas narrativos](research/narrative-systems.md) · [Provedores de IA](research/ai-providers.md) · [Infraestrutura](research/infrastructure-research.md) · [Licenças](research/licensing-research.md) |
| **Requisitos** | [Visão](requirements/product-vision.md) · [Academy](requirements/academy-prd.md) · [Stories](requirements/stories-gdd.md) · [Learning Engine](requirements/learning-engine-spec.md) · [Currículo A1 e B1](requirements/curriculum-a1-b1.md) · [Funcionais](requirements/functional-requirements.md) · [Não funcionais](requirements/non-functional-requirements.md) · [Aceitação](requirements/acceptance-criteria.md) |
| **Arquitetura** | [Sistema](architecture/system-architecture.md) · [Dados](architecture/database-model.md) · [API](architecture/api-contracts.md) · [Autenticação](architecture/authentication.md) · [AI Gateway](architecture/ai-gateway.md) · [Eventos](architecture/learning-events.md) · [Motor narrativo](architecture/narrative-engine.md) · [Conteúdo](architecture/content-schema.md) · [Implantação](architecture/deployment-strategy.md) |
| **Design** | [Academy](design/academy-ux.md) · [Stories](design/stories-ux.md) · [Design system](design/design-system.md) · [Acessibilidade](design/accessibility.md) · [Celular](design/mobile-experience.md) · [Arte](design/art-direction.md) · [Áudio](design/audio-direction.md) |
| **Segurança** | [Ameaças](security/threat-model.md) · [LGPD](security/privacy-lgpd.md) · [IA](security/ai-security.md) · [Abuso](security/abuse-prevention.md) |
| **Testes** | [Estratégia](testing/test-strategy.md) · [Pedagógica](testing/pedagogical-validation.md) · [Narrativa](testing/narrative-validation.md) · [IA](testing/ai-evaluation.md) |
| **Decisões** | [Registro](decisions/decision-log.md) · [Pendentes](decisions/pending-decisions.md) |
| **Roadmap** | [Fases e dependências](roadmap/implementation-roadmap.md) · [Riscos](roadmap/risk-register.md) · [Custos](roadmap/cost-estimates.md) · [Trabalho com IA](roadmap/ai-workflow.md) · [Revisão da Fase 0](roadmap/phase-0-review.md) · [Rastreabilidade](roadmap/traceability.md) |

## Onde estão alguns temas

- **Mapa de dependências:** dentro do roadmap.
- **Prazos de guarda de dados:** [database-model](architecture/database-model.md), seção 8.
- **Orçamentos de peso:** [mobile-experience](design/mobile-experience.md), seção 3.
- **O que a IA garante ou não:** [ai-security](security/ai-security.md), seção 3.
- **Administração, editor e produção de conteúdo:** [content-schema](architecture/content-schema.md), seções 6 e 7.
- **Skills e agentes:** [ai-workflow](roadmap/ai-workflow.md).

## Identificadores

`C` confirmada · `T` técnica · `H` hipótese · `P` pendente · `L` limitação · `R` risco · `FR`/`NFR` requisitos · `AC` aceitação · `A`/`I` fontes acadêmicas e institucionais.

## Manutenção

Cada assunto tem **um** documento responsável; os demais apontam para ele. Preços e limites levam data de consulta e devem ser revistos antes de qualquer contratação. **Nenhum documento desta pasta contém segredo de campanha;** eles ficarão só em `content/campaigns/*/sealed/`.
