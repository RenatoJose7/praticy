# Estratégia de implantação

**Responsabilidade:** ambientes, entrega, backup e recuperação. **Só o ambiente local existe.** Contas externas exigem aprovação.

## 1. Ambientes

| Ambiente | Dados | IA |
|---|---|---|
| Local | PGlite em `.data/` (T-33), fictícios | Simulada por padrão |
| Prévia | Projeto Supabase de teste (`praticy-dev`), fictícios | Plano gratuito, só dados sintéticos |
| Produção | Projeto Supabase real | Plano gratuito, só na conta do Renato (T-18) |

Os dois projetos ativos do plano grátis cobrem prévia e produção.

## 2. Entrega

```mermaid
flowchart LR
  PR[Pull request] --> CI[Tipos, lint, testes, validação de conteúdo] --> PV[Prévia] --> E2E[Playwright] --> OK[Sua aprovação] --> PR2[Produção] --> SM[Verificação rápida]
```

- Migração compatível antes do código; remoção em entrega posterior.
- Reversão: republicar a versão anterior do Worker. Conteúdo reverte separadamente.
- Funções novas atrás de chave de configuração.

### Endereço

Subdomínio da Mireva (C-24), com cookie restrito ao próprio subdomínio, sem alcançar o site principal. Se o DNS da Mireva não estiver na Cloudflare, publica-se por **Pages com CNAME**, sem mover o domínio ([opções](../research/infrastructure-research.md)).

### Repositório público

Nunca enviar chaves, dados de usuário ou exportações. Gabaritos e segredos narrativos **ficam visíveis a quem procurar no GitHub**; o servidor só impede que o próprio jogo os revele.

## 3. Segredos

Ficam em Workers Secrets e GitHub Secrets, nunca no repositório nem no pacote do navegador. Varredura automática na CI. Rotação a cada 6 meses ou em suspeita.

## 4. Backup

O plano grátis do Supabase **não tem backup automático**.

- Diário: `pg_dump` por tarefa agendada → criptografado → R2 (outro provedor).
- A cópia é criptografada ainda no executor; nunca vira anexo nem registro da tarefa, que são públicos neste repositório. Antes da primeira conta de terceiros, reavaliar rodar em máquina própria.
- Retenção: 7 diários, 4 semanais, 3 mensais. Dados de conta excluída saem em até ~90 dias; informar na política. Toda restauração reaplica a lista de exclusões antes de reabrir.
- **Teste de restauração** antes do primeiro usuário real e a cada trimestre.
- A pausa por inatividade (1 semana) não deve ocorrer com uso diário. Se ocorrer: aviso e religamento manual.

## 5. Monitoramento

| Sinal | Alerta |
|---|---|
| API indisponível por 5 min | E-mail |
| Erros > 2% | E-mail |
| Consumo de IA em 50%, 80%, 100% | E-mail; corte em 100% |
| Banco em 70% do limite | E-mail |
| Backup ausente há 26 h | E-mail |

## 6. Contingência

| Queda | Efeito | Ação |
|---|---|---|
| IA | Funções alternativas | Automático |
| Supabase | Aplicações indisponíveis; respostas da Academy já carregada esperam no aparelho; a história pausa | Aguardar ou restaurar |
| R2 | Sem áudio e imagens novas | Texto segue funcionando |
| Cloudflare | Tudo indisponível | Aguardar; migração para Node documentada |

## 7. PWA

Benefício concreto: ícone na tela inicial e cache de áudio. Sem promessa de uso offline, pois o motor narrativo é do servidor. Entra na Fase 8, se os testes mostrarem ganho.
