# Autenticação e autorização

**Responsabilidade:** identidade, sessão, papéis e acesso.

## 1. Escolha

Supabase Auth, com a API como intermediária da sessão. O navegador não guarda token em `localStorage`: a API o mantém em cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Lax`.

## 2. Fluxos

| Fluxo | Comportamento |
|---|---|
| Cadastro | E-mail e senha + Turnstile → resposta neutra → verificação por e-mail |
| Login | Senha ou link mágico; limite por IP e por conta |
| Verificação | Obrigatória antes de qualquer função com IA |
| Recuperação | Link de uso único; encerra as demais sessões |
| Sessões | Renovação rotativa; "sair de todos os dispositivos" |
| Exclusão | Login recente → confirmação → bloqueio imediato → apagamento em até 7 dias; backups expiram depois |
| Exportação | Na Fase 1: JSON baixado na hora, após conferir a senha. CSV entra com o vocabulário |

As mensagens não revelam se um e-mail existe. Senha de no mínimo 10 caracteres, sem regras de composição. A checagem de senhas vazadas do Supabase [não está no plano grátis](https://supabase.com/pricing); avaliar alternativa por faixa de hash.

Login social fica para depois: reduz senha fraca, mas envolve terceiros.

**Como está:** a API confere a sessão no provedor a cada requisição, para que "sair de todos" e o bloqueio valham na hora. Custa uma ida a mais ao Supabase; medir contra NFR-02 na publicação. O link de ativação pede um clique, pois leitores de e-mail abrem links sozinhos, e o token fica depois do `#`, que não chega ao servidor.

**Projeto Supabase de teste:** em São Paulo (`sa-east-1`) desde 29/12/2026; o primeiro, `praticy-dev`, ficou em Oregon e foi substituído. Rodando no computador (`pnpm dev:supabase`), a API pede o link ao Supabase (`/admin/generate_link`) e o mostra no terminal; nenhum e-mail sai. Papel de administrador e acesso à IA são dados por SQL, uma vez.

**E-mail na publicação (consulta em 29/12/2026):** no plano grátis, projeto criado a partir de 03/06/2026 [não edita os modelos de e-mail](https://supabase.com/docs/guides/auth/auth-email-templates) com o envio embutido, que só atende membros da equipe e [2 mensagens por hora](https://supabase.com/docs/guides/auth/auth-smtp). Portanto, publicar o cadastro exige um serviço de e-mail próprio. Com ele: modelos em `/academy/confirmar#token={{ .TokenHash }}&nome={{ .Data.display_name }}` e `/academy/nova-senha#token={{ .TokenHash }}`. Em qualquer caso: senha mínima de 10 e confirmação de e-mail ligada.

## 3. Papéis

| Papel | Pode |
|---|---|
| `learner` | Usar as aplicações |
| `editor` | Ver relatos e publicar conteúdo |
| `admin` | Usuários, limites, provedores, auditoria |

O papel fica em tabela só alterável pelo servidor, verificado **em cada requisição administrativa**. Administradores usam segundo fator (TOTP, incluso no plano grátis). O painel oculta spoilers por padrão.

## 4. Camadas

1. Interface: esconde o que não cabe. **Não é segurança.**
2. API: autentica, verifica papel e posse.
3. RLS: nega por padrão; a política compara `auth.uid()` com `user_id`.
4. Testes automáticos com dois usuários em toda tabela (AC-17).

## 5. Maioridade

O cadastro previsto é público e para maiores de 18. O [guia da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf) trata jogos eletrônicos e sistemas de IA conversacional como de acesso provável por menores, por presunção que só cai com justificativa. Portanto, **uma caixa "tenho 18 anos" pode não bastar**.

Arquitetura preparada: campo `age_assurance = none | self_declared | verified`, com método substituível.

**Decisão (C-18):** o cadastro fica aberto, com autodeclaração de maioridade. Medidas de proteção que o acompanham:

- IA desligada nas contas de outras pessoas (T-18).
- Terror sem conteúdo impróprio para menores (T-19).
- Chave de configuração para fechar o cadastro a qualquer momento (FR-007).
- Política de privacidade, exportação e exclusão prontas **antes** de abrir.
