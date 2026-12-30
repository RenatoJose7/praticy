# Autenticação e autorização

**Responsabilidade:** identidade, sessão, papéis e acesso.

## 1. Escolha

Supabase Auth, com a API como intermediária da sessão. O navegador não guarda token em `localStorage`: a API o mantém em cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Lax`.

## 2. Fluxos

| Fluxo | Comportamento |
|---|---|
| Cadastro | E-mail e senha + Turnstile → resposta neutra → código de 6 números por e-mail, com botão como alternativa |
| Login | Senha ou link mágico; limite por IP e por conta |
| Verificação | Obrigatória antes de qualquer função com IA |
| Recuperação | Código ou botão de uso único; encerra as demais sessões |
| Sessões | Renovação rotativa; "sair de todos os dispositivos" |
| Exclusão | Login recente → confirmação → bloqueio imediato → apagamento em até 7 dias; backups expiram depois |
| Exportação | Na Fase 1: JSON baixado na hora, após conferir a senha. CSV entra com o vocabulário |

As mensagens não revelam se um e-mail existe. Senha de no mínimo 10 caracteres, sem regras de composição. A checagem de senhas vazadas do Supabase [não está no plano grátis](https://supabase.com/pricing); avaliar alternativa por faixa de hash.

**Google opcional.** A entrada usa a conta existente. Para uma conta nova, a pessoa escolhe o nome e declara ter 18 anos ou mais em Criar conta. A API confere a abertura do cadastro antes e depois da autorização. O gatilho de criação no banco continua exigindo cadastro aberto e declaração de idade. A API recebe o código em `/api/v1/auth/google/callback`, com estado, PKCE e nonce vinculados ao navegador por dez minutos. No cadastro, consulta o e-mail verificado no Google e solicita a criação com os metadados da declaração. O Supabase valida o ID token e faz a associação da identidade. Só um perfil ativo recebe cookies de sessão.

Para ativar, criar um cliente OAuth Web com retorno exato em `https://praticy.mirevadesign.com.br/api/v1/auth/google/callback`. Configurar o mesmo cliente no provedor Google do Supabase, mantendo a verificação do nonce, e definir `GOOGLE_CLIENT_ID` e o segredo `GOOGLE_CLIENT_SECRET` no Worker. Sem o par, os botões ficam ocultos. Conferir uma conta existente com cadastro fechado e, em ambiente de teste com cadastro aberto, um novo perfil e o consentimento. Para exportar ou excluir uma conta criada só com Google, primeiro definir senha em “Esqueci a senha”.

Referências consultadas em 30/12/2026 — [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) e [Google no Supabase](https://supabase.com/docs/guides/auth/social-login/auth-google).

[Entrada no computador](google-entrar.jpg) e [cadastro no celular](google-criar-conta.jpg), com a opção habilitada em simulação local.

**Como está:** a API confere a sessão no provedor a cada requisição, para que "sair de todos" e o bloqueio valham na hora. Custa uma ida a mais ao Supabase; medir contra NFR-02 na publicação. O link de ativação pede um clique, pois leitores de e-mail abrem links sozinhos, e o token fica depois do `#`, que não chega ao servidor.

**Código por e-mail (C-41, T-54):** código e link vêm do mesmo pedido ao Supabase; usar um gasta o outro, e pedir de novo invalida os dois. O código só vale junto do e-mail. São 6 tentativas por e-mail a cada 15 minutos, de qualquer endereço. Quem for barrado por tentativas de outra pessoa ainda entra pelo botão. No cadastro, o "nome" só aparece no e-mail se for curto e sem endereço ou marcação, porque qualquer um pode cadastrar o e-mail de outra pessoa.

**Projeto Supabase de teste:** em São Paulo (`sa-east-1`) desde 29/12/2026; o primeiro, `praticy-dev`, ficou em Oregon e foi substituído. Rodando no computador (`pnpm dev:supabase`), a API pede código e link ao Supabase (`/admin/generate_link`) e envia pelo Resend se houver `RESEND_API_KEY`; sem a chave, ou se o envio falhar, eles aparecem no terminal. Papel de administrador e acesso à IA são dados por SQL, uma vez.

**E-mail na publicação (consulta em 29/12/2026):** sai pelo [Resend](https://resend.com/docs/api-reference/emails/send-email), com `RESEND_API_KEY` e `MAIL_FROM`. Enquanto o subdomínio não for verificado, o endereço de teste só entrega ao e-mail do dono da conta. O envio acontece depois da resposta, para que nem erro nem demora revelem quem tem conta. O envio do próprio Supabase não serve: no plano grátis, projeto criado a partir de 03/06/2026 [não edita os modelos de e-mail](https://supabase.com/docs/guides/auth/auth-email-templates) com o envio embutido, que só atende membros da equipe e [2 mensagens por hora](https://supabase.com/docs/guides/auth/auth-smtp). No Supabase: senha mínima de 10 e confirmação de e-mail ligada.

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
