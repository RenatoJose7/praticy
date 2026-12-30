# Organização do trabalho com IA

**Responsabilidade:** sessões, contexto, skills e agentes durante o desenvolvimento. Nenhuma skill de terceiro foi instalada para o projeto.

## 1. Economia de contexto

1. `CLAUDE.md` curto: regras e ponteiros. Detalhes só quando a tarefa pede.
2. Uma sessão por tarefa com fim claro.
3. Ler o documento responsável, não a pasta inteira.
4. Decisões vão para o log; não ficam só na conversa.
5. Scripts fazem verificação repetitiva; o modelo lê apenas o resumo.
6. Modelo mais simples para tarefas mecânicas; mais capaz para arquitetura, segurança e narrativa.

## 2. Separação obrigatória

| Sessão | Acessa campanha lacrada? | Conversa com você? |
|---|---|---|
| Programação | Não, usa o episódio-teste | Sim |
| Currículo | Não | Sim |
| Escrita narrativa | Sim | Só relatório público |
| Revisão narrativa | Sim | Só relatório público |

## 3. Skills e ferramentas

| Item | Finalidade | Benefício | Custo | Dependências | Riscos | Necessário? |
|---|---|---|---|---|---|---|
| Context7 (já disponível) | Documentação atual de bibliotecas | Evita API antiga | Tokens; plano da conta não verificado | Conexão ativa | Consulta sai para terceiro; não enviar segredo | **Sim**, Fase 1 |
| `frontend-design` (já disponível) | Direção visual | Menos aparência genérica | Tokens | Nenhuma | Conflitar com o design system | Útil ao criar telas |
| Navegador embutido (já disponível) | Conferir telas | Evidência visual | Tokens de imagem | Servidor local | Baixo | **Sim**, desde a fatia |
| `security-review` e `code-review` (já disponíveis) | Revisar mudanças | Segundo olhar | Tokens | Git | Falsa segurança | **Sim**, antes de marcos |
| Skill própria: aula (A1 e B1) | Formato, nível e revisão | Consistência | Criar e manter | Esquema de conteúdo | Padronizar demais | Após a 3ª aula manual |
| Skill própria: cena lacrada | Formato e regras de spoiler | Menos vazamento | Criar e manter | Motor narrativo | Conter segredo por engano | Na Fase 5 |
| Skills de terceiros | — | — | — | — | Código desconhecido | **Não agora** |

### Repositório público

A programação não lê `content/campaigns/*/sealed/`. Buscas no projeto devem excluir essa pasta, para nenhum trecho aparecer na conversa com você.

## 4. Agentes

Agentes paralelos gastam mais, pois recomeçam o contexto. Usar em três casos: leitura ampla, revisão independente e trabalho lacrado. Nunca dois escrevendo nos mesmos arquivos.

## 5. Rotina

Tarefa → documento responsável → implementação pequena → testes → atualizar log se algo mudou. Ações externas, pagas ou irreversíveis exigem sua confirmação.
