# Requisitos não funcionais

**Responsabilidade:** qualidades mensuráveis. Metas marcadas (H) são hipóteses a confirmar na fatia vertical.

| ID | Tema | Requisito |
|---|---|---|
| NFR-01 | Desempenho | Academy: conteúdo principal em ≤ 2,5 s em 4G simulado e celular intermediário (H) |
| NFR-02 | Desempenho | API sem IA: p95 ≤ 400 ms (H) |
| NFR-03 | Desempenho | Glosa local em ≤ 50 ms após a ação |
| NFR-04 | Desempenho | NPC dinâmico: p50 ≤ 2 s e p95 ≤ 5 s; após 6 s, fala alternativa escrita (H) |
| NFR-05 | Jogo | ≥ 30 fps no celular de referência, a definir |
| NFR-06 | CPU | API ≤ 7 ms de CPU no p95, com margem para o limite de 10 ms |
| NFR-07 | Disponibilidade | Sem IA, toda aula, revisão e campanha pode ser concluída. Perdem-se conversa livre, tutor e correção automática de texto aberto |
| NFR-08 | Dados | Perda máxima aceitável: 24 h. Restauração em ≤ 4 h, testada por trimestre |
| NFR-09 | Salvamento | Decisão confirmada pelo servidor sobrevive a queda de rede e troca de aparelho. Em perda do banco, vale NFR-08 (até 24 h) |
| NFR-10 | Segurança | Autorização no backend; RLS nega por padrão em toda tabela com dado de usuário; escrita só por funções do servidor (T-23) |
| NFR-11 | Privacidade | O sistema não envia nome de cadastro, e-mail nem identificador a provedor de IA. O que a pessoa escrever sobre si no texto livre **pode ir**, só em plano pago ou na conta do Renato |
| NFR-12 | Privacidade | Áudio não sai do dispositivo por padrão |
| NFR-13 | Acessibilidade | WCAG 2.2 nível AA nas telas em HTML |
| NFR-14 | Compatibilidade | Duas últimas versões de Chrome, Edge, Firefox e Safari; largura mínima de 360 px |
| NFR-15 | Custo | Teto mensal configurável de IA; ao atingir, desliga, não cobra a mais |
| NFR-16 | Manutenção | Domínio pedagógico e narrativo sem dependência de React, Phaser ou provedor de IA |
| NFR-17 | Testes | Regras do Learning Engine e do motor narrativo com ≥ 90% de cobertura de ramos |
| NFR-18 | Conteúdo | Nada é publicado sem validação automática, revisão por IA independente e sua aprovação do lote registrada |
| NFR-19 | Spoilers | Nenhum segredo **marcado** e não liberado em resposta do aplicativo, log, relatório público ou pedido à IA. Não cobre o repositório público nem insinuação da IA |
| NFR-21 | Carga | Orçamentos de [mobile-experience](../design/mobile-experience.md), seção 3, verificados na CI (H) |
| NFR-22 | Dados | Prazos de [database-model](../architecture/database-model.md), seção 8, aplicados por rotina diária com registro |
| NFR-20 | Internacionalização | Textos de interface fora do código; conteúdo com campo de idioma. Sem tradução agora |
