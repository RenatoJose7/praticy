# Registro de riscos

**Responsabilidade:** riscos, sinais e respostas. P e I: B (baixo), M (médio), A (alto). Rever ao fim de cada fase.

| ID | Risco | P | I | Mitigação | Indicador de ocorrência | Contingência | Residual |
|---|---|---|---|---|---|---|---|
| R-01 | **Escopo excessivo** | A | A | Fatia vertical, critérios de saída, lotes de pares A1 + B1 com medida | Fase sem uso real; piloto acima de 2× o tempo previsto | Reduzir o lote; decidir P-02 com dados | **A** |
| R-02 | **Qualidade pedagógica insuficiente** | A | A | Revisão cruzada por IA, resolução cega, contestação | Contestação > 5%; erro > 40% | Retirar unidade; buscar revisor | **A** |
| R-03 | Avaliações imprecisas | A | M | Faixa e confiança, estado incerto, teste externo | Diferença de mais de uma faixa | Recalibrar; ocultar nível | M |
| R-04 | Falta de prática oral espontânea | A | A | Tarefas de fala; indicar conversa com pessoas | Speaking parado com Writing subindo | Aulas externas complementares | **A** |
| R-05 | Limitações de pronúncia | A | M | Sem nota automática; comparação própria; pares mínimos com várias vozes | Usuário espera nota | Manter comparação própria; reavaliar | M |
| R-06 | Conteúdo gerado incorretamente | A | A | Validação automática + segunda IA + referência citada | Divergências por 100 itens | Parar geração; reverter versão | **A** |
| R-07 | Dependência de IA | M | M | Alternativa sem IA em toda função | Função bloqueada em teste | Desligar por configuração | B |
| R-08 | Custos imprevisíveis | M | M | Teto rígido e cotas | Gasto diário 3× a média | Corte automático | B |
| R-09 | Cadastro público e abuso | M | A | Turnstile, limites, chave de fechamento | Contas novas em pico | Fechar cadastro | B |
| R-10 | Licenciamento | M | A | Manifesto obrigatório; só obra livre no Brasil e nos EUA; recursos redistribuíveis | Recurso sem origem | Substituir recurso | B |
| R-11 | **Vazamento de spoilers** | A | A | Pasta `sealed/` com aviso, IDs opacos, sessões separadas | Você soube antes | Trocar de história | **A**: repositório público |
| R-12 | Inconsistências narrativas, inclusive falas de IA que insinuam algo falso | M | A | Validador + leitura por outra IA; caderno só com fatos do motor | Relatos de contradição; taxa acima da meta | Corrigir sem afetar saves | M |
| R-13 | Complexidade de ramificações | M | M | Até ~20 variáveis; convergência | Validador > 60 s | Fundir caminhos | B |
| R-14 | Adaptação linguística prejudicar a história | M | M | Mesmos fatos por variante; só um nível no início | Jogador nota simplificação | Voltar ao texto-base com glosa | M |
| R-15 | Latência de diálogos | M | M | Limite de 6 s e fala escrita | p95 > 5 s | Outro modelo; menos falas livres | B |
| R-16 | **Produção audiovisual** | A | A | Pacotes prontos; campanha curta | Arte atrasa mais que o código | Reduzir cenas; mais texto | M |
| R-17 | Desempenho mobile | M | M | Orçamento de peso; aparelho real | < 30 fps | Reduzir efeitos e mapas | B |
| R-18 | **Privacidade e menores** | M | A | IA só na conta do administrador, poucos dados, terror leve | Menor identificado; notificação | Fechar cadastro; suspender contas; acionar jurídico | **A** (C-18) |
| R-19 | Segurança | M | A | RLS, CSP, testes com dois usuários | Acesso indevido em teste ou log | Plano de incidente | M |
| R-20 | Manutenção por uma pessoa | A | M | Monólito, poucas dependências, testes | Mais de 30% do tempo em correções | Congelar funções | M |
| R-21 | Dependência de fornecedores | M | M | Interfaces próprias, backup em outro provedor | Mudança de plano ou preço | Migrar (Hono em Node, S3, Postgres) | B |
| R-22 | Esgotamento de cotas | M | M | Reserva de 20%, divisão por garantia e fundo | Resposta 429; garantia < 10 pedidos | Modo sem IA | B |
| R-23 | **Construir em vez de estudar** | A | A | Usar desde a fatia; mínimo semanal de estudo | Semana com código e sem sessão | Pausar desenvolvimento | M |
| R-25 | **Vazio entre A1 e B1** | A | M | Ponte de 10 minimódulos; aviso claro; A2 antes de B2 | Aluno da ponte erra > 40% em B1-01 | Encaminhar a material externo de A2 | M |
| R-26 | Perda de detalhe ao compactar eventos | M | B | Conferência antes de apagar; ajustes; exportação | Divergência na rotina | Interromper; guardar arquivo frio | B |
| R-27 | Diferencial menor que o imaginado | A | M | Priorizar utilidade pessoal; testar história com consequência | Você prefere outro produto após a fatia | Reduzir a Stories ou usar apps prontos como apoio | M |
| R-28 | Fornecedor sem cláusula brasileira de transferência | M | M | Conferir contratos antes de terceiros | Resposta negativa do fornecedor | Trocar fornecedor; não abrir cadastro | M |
| R-29 | **C1 prometido sem sustentação**: volume de conteúdo, erros sutis e nenhuma revisão humana | A | A | Validar antes de ampliar; material real desde B2; teste externo a cada nível | Nível interno sobe e o externo não | Baixar a meta anunciada para B2; contratar professor para B2 e C1 | **A** |
| R-24 | Autor e estudante são a mesma pessoa | A | M | Conteúdo escrito e revisado por outros | Você reconhece respostas | Itens novos para avaliação | M |

## Os cinco que mais importam

1. **R-01 e R-16** juntos: o volume de conteúdo e arte é maior que o de código. O paralelo A1 + B1 é decisão sua e aumenta o risco; o piloto mede quanto.
2. **R-23**: o projeto pode consumir o tempo que deveria ser de inglês.
3. **R-04**: residual alto e assumido. O produto não resolve conversa espontânea.
4. **R-18**: privacidade e menores; a consulta está em P-09.
5. **R-02 e R-06**: ensinar errado é pior do que não ensinar, e não haverá revisor humano. Nenhuma unidade será chamada de validada.
