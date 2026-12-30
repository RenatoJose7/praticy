# Critérios de aceitação

**Responsabilidade:** quando algo está pronto. Formato: Dado / Quando / Então.

## 1. Fatia vertical (portão principal)

| ID | Critério |
|---|---|
| AC-01 | Dado um usuário novo, quando faz login na Academy e abre Stories, então não precisa entrar de novo |
| AC-02 | Dado o episódio-teste, quando o jogador consulta "figure out" em "couldn't figure out", então vê o sentido da expressão, sem chamada de IA |
| AC-03 | Dado um erro com *since*, quando ocorre em conversa livre, então o NPC continua e o evento é gravado uma única vez. Verificado na conta com IA; nas demais, o mesmo erro vem de exercício escrito com regra |
| AC-03b | Dada uma conta sem IA, quando chega a cena de conversa livre, então aparecem opções escritas e a cena avança |
| AC-04 | Dado esse evento, quando o usuário abre a Academy, então recebe uma sugestão leve que cita a origem sem revelar a história; com 3 erros em 2 contextos, vira dificuldade com bloco próprio |
| AC-05 | Dado o exercício concluído, quando passam os dias definidos, então a estrutura volta em **outro** contexto |
| AC-06 | Dada a IA desligada, quando o episódio é jogado, então chega ao fim |
| AC-07 | Dado o episódio iniciado no computador, quando continua no celular, então retoma na última ação confirmada; se os dois agirem, vence a primeira e o outro recebe aviso |
| AC-08 | Dados os marcadores secretos do episódio-teste, quando se busca em toda resposta de rede, pacote do navegador, log e **pedido à IA**, então nenhum aparece antes da liberação |
| AC-09 | Renato avalia: a história interessa? O fluxo ajuda? O dicionário atrapalha? Continuaria? |

## 2. Por área

| ID | Critério |
|---|---|
| AC-10 | No conjunto de referência: correção por **regra** não marca nenhuma alternativa listada como errada; correção por **IA** marca certo como errado em ≤ 2% |
| AC-11 | Resposta que o sistema não sabe julgar aparece como "incerta" e não reduz domínio |
| AC-12 | O nivelamento mostra faixa e confiança por competência, com o aviso de estimativa; sem IA, escrita e fala aparecem como "ainda não sabemos" |
| AC-13 | Oito acertos de múltipla escolha não levam um objetivo a "Demonstrado" |
| AC-14 | Consultar palavra não altera domínio |
| AC-15 | Dentro da janela de 12 meses, recalcular com o mesmo retrato, eventos, ajustes, versão e data de referência produz resultado idêntico |
| AC-16 | Durante a avaliação, tutor e dicionário ficam indisponíveis, inclusive pela API |
| AC-17 | Usuário A não lê nem altera dados de B, por tela, API ou banco |
| AC-18 | Saída de IA fora do esquema, com intenção fora da lista ou com nome, número ou termo reprovado pelas listas é substituída por fala escrita, em 100% dos casos do teste automático. **Não afirma** que toda falsidade é detectada |
| AC-19 | Cada motivo de IA indisponível mostra a mensagem própria; só a cota esgotada promete horário |
| AC-20 | Toda campanha publicada tem finais alcançáveis, sem referência inválida e com recursos licenciados |
| AC-21 | Um salvamento de versão anterior abre ou recebe migração segura; nunca falha em silêncio |
| AC-22 | Excluir a conta bloqueia na hora e apaga os dados ativos em até 7 dias; após restaurar um backup antigo, a conta excluída continua ausente |
| AC-23 | Dicionário e diálogo operam só com teclado; o atalho `D` pode ser desligado e não age em campo de texto |
| AC-24 | Compactar um usuário fictício com 14 meses de eventos mantém estado idêntico; divergência simulada interrompe e nada é apagado |
| AC-25 | Anular evidência já compactada gera ajuste e muda o estado de forma rastreável |
| AC-26 | Cota: com 1 conta ativa, ela alcança `min(T, G)`; com 5 e com 20, os limites batem com a tabela do AI Gateway e quem ainda não usou mantém sua garantia mesmo com os demais no máximo; 50 pedidos simultâneos não ultrapassam a cota |
| AC-27 | IA na fala livre: metas empíricas de [ai-evaluation](../testing/ai-evaluation.md) cumpridas para o modelo e prompt em uso, com data registrada |
| AC-28 | Resposta da Academy enviada sem rede é gravada uma vez ao reconectar; ação de Stories sem rede não avança a cena |
| AC-29 | Texto do aluno e fala gerada não aparecem em `ai_cache` |
| AC-30 | Reverter correção de texto não quebra partida aberta; versão retirada mostra mensagem e saída |
| AC-31 | Nenhum item sem conferência humana registrada aparece como "validado" |
| AC-32 | A CI falha se um pacote passar do orçamento de peso |
| AC-34 | Item de vocabulário: revisar reagenda por FSRS; editar, suspender, excluir e exportar funcionam; suspenso não aparece na fila |
| AC-35 | Publicar, bloquear conta e mudar limite geram registro de auditoria; relatos entram na fila; o painel oculta spoilers até ação explícita |
| AC-36 | Com o cadastro fechado, ninguém cria conta; aberto, exige declaração de maioridade |
| AC-37 | Qualquer unidade publicada abre pela navegação, mesmo fora da recomendação |
| AC-38 | Objetivo só de leitura ou escuta chega a "Demonstrado" com 2 materiais inéditos; 180 dias sem uso marcam "a revisar", sem rebaixar |
| AC-33 | Uma escrita direta na tabela de eventos com o token do usuário é recusada |

## 3. Conteúdo

Uma unidade pode ser publicada **como piloto** quando: objetivos têm avaliação correspondente; respostas foram verificadas; a cobertura lexical está na faixa; o áudio foi conferido; **uma segunda IA independente aprovou** gramática, naturalidade e nível, sem divergência aberta; não há duplicata relevante; a versão está registrada. Só passa a "validada" com conferência de pessoa proficiente.

O **lote piloto** está pronto quando há 2 unidades de A1, 2 de B1 e 4 minimódulos da ponte publicados como piloto, com as medidas do [currículo, seção 4.3](curriculum-a1-b1.md) registradas.

## 4. Encerramento da Fase 0

Verificado em [phase-0-review.md](../roadmap/phase-0-review.md). A ligação requisito → critério → fase está em [traceability.md](../roadmap/traceability.md).
