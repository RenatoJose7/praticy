# Prevenção de abuso

**Responsabilidade:** uso indevido de contas, cotas e recursos.

## 1. Cenários

| Abuso | Impacto | Controle |
|---|---|---|
| Contas em massa | Esgota banco e e-mail | Turnstile, e-mail verificado, limite por IP, chave para fechar o cadastro |
| IA como chat gratuito | Custo | Escopo por função, entrada curta, limite por usuário |
| Repetição automática | Cota | Limite por minuto, idempotência |
| Raspagem de conteúdo | Cópia | Só autenticado, limite por rota |
| Envio de e-mail a terceiros | Reputação do domínio | Intervalo por endereço |
| Texto ofensivo ou ilegal | Risco legal | Filtro, termos, suspensão |
| Relatos falsos | Ruído | Limite e agrupamento |

## 2. Limites iniciais (H-18, configuráveis)

| Recurso | Por minuto | Por dia |
|---|---|---|
| Fala com NPC | 6 | 60 |
| Tutor | 4 | 25 |
| Correção de texto (no código: T-77) | — | 10 por pessoa, 300 no site |
| Glosa por IA | 6 | 30 |
| API comum | 120 | 5.000 |
| Tentativas de login | 5 | 30 |

Os limites diários ficam acima do perfil intenso da [estimativa de custos](../roadmap/cost-estimates.md) (65 pedidos por dia) no total, mas **valem também o teto global e o orçamento**, sempre prioritários. Se a cota do provedor for menor, eles caem pela fórmula do [AI Gateway](../architecture/ai-gateway.md). A soma dos limites (120) é o `T` da fórmula.

## 3. Níveis de resposta

1. Aviso claro com horário de retorno.
2. Desaceleração.
3. Suspensão da função para a conta.
4. Suspensão da conta, com revisão humana e contestação.
5. Desligamento geral da função (chave de emergência).

## 4. Isolamento de custo

- Orçamento mensal rígido; corte em 100%.
- A divisão entre pessoas segue o [AI Gateway, seção 7](../architecture/ai-gateway.md): sozinho, você usa toda a cota; com mais gente, há garantia mínima e fundo comum.
- Alerta se o dia superar 3 vezes a média dos últimos 7.

## 5. Sem exagero

Nada de impressão digital do navegador nem bloqueio por país. Coletar mais dados para impedir abuso criaria outro problema de privacidade.
