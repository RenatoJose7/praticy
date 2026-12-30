# Infraestrutura

**Responsabilidade:** comparar serviços e limites. Custos em [cost-estimates.md](../roadmap/cost-estimates.md). **Consulta:** 2026-12-29.

## 1. Hospedagem

| | Cloudflare Workers | Vercel |
|---|---|---|
| Grátis | [100 mil req/dia, 10 ms de CPU por requisição](https://developers.cloudflare.com/workers/platform/limits/) | [100 GB de transferência](https://vercel.com/docs/plans/hobby) |
| Arquivos estáticos | **Gratuitos e ilimitados** | Contam na transferência |
| Uso comercial no grátis | Não encontrei vedação nas páginas lidas | **Proibido**: Hobby é ["pessoal ou não comercial"](https://vercel.com/legal/terms) |
| Pago | US$ 5/mês mínimo | US$ 20 por desenvolvedor/mês |
| Next.js | Via adaptador [OpenNext](https://opennext.js.org/cloudflare) | Nativo |

Um jogo transfere muitos arquivos, o que favorece estático ilimitado. O risco é o limite de **10 ms de CPU**. Espera por banco e IA não consome CPU, mas renderizar páginas no servidor pode estourar. Daí a recomendação de não usar renderização no servidor.

## 2. Aplicação: comparação

As duas aplicações ficam **atrás de login** e são muito interativas. SEO e renderização no servidor trazem pouco.

| Critério | React + Vite + Hono (C-17) | Next.js na Vercel | Next.js na Cloudflare |
|---|---|---|---|
| Adequação | Boa: telas interativas, jogo em canvas | Boa; mais do que o necessário | Boa |
| Complexidade | Duas peças simples | Uma peça maior, com regras de cache | Adaptador a mais |
| Desenvolvimento | Rotas e dados montados por nós | **Mais pronto**; você talvez conheça melhor | Depende do adaptador |
| Limite grátis | 10 ms de CPU por requisição | Uso pessoal, não comercial | CPU com renderização |
| Uso comercial | Sem vedação encontrada | US$ 20 por pessoa/mês | US$ 5/mês |
| Portabilidade | Hono roda em Node | Média | Média |
| Acessibilidade | Igual: depende do nosso HTML | Igual | Igual |
| Dependência de fornecedor | Baixa a média (Workers, R2) | Média a alta | Média |

**O que se perde com C-17:** convenções prontas, exemplos em maior número e páginas públicas renderizadas. Se um dia houver site de divulgação, ele pode ser uma página estática separada. Popularidade não pesou na escolha.

### Situação de cada tecnologia

| Tecnologia | Situação | Protótipo precisa provar |
|---|---|---|
| React, Vite, Hono, Cloudflare | **Confirmada** (C-17) | CPU ≤ 7 ms no p95 com motor narrativo |
| Phaser 4 | Recomendação (T-03) | 30 fps e memória em celular real |
| Supabase, R2 | Recomendação (T-08) | Escrita pela API com menor privilégio (T-23) |
| Formato narrativo próprio | Hipótese (H-08) | Escrever a mesma cena em Ink |
| Biblioteca de análise de texto | Hipótese (H-07) | 500 frases |
| Kokoro | Recomendação (T-11) | Escuta de A1, vogais finais e -ed |
| Gemini Flash-Lite | Hipótese | Avaliação de IA |
| Vercel, Phaser 3, Ink como base | Rejeitadas | — |

## 3. Banco, autenticação e arquivos

| Serviço | Grátis | Problema |
|---|---|---|
| **Supabase** ([preços](https://supabase.com/pricing)) | 500 MB, 5 GB de saída, 1 GB de arquivos, 50 mil usuários ativos, 2 projetos | **Pausa após 1 semana inativo; sem backup automático**. Pro: US$ 25/mês |
| Neon ([preços](https://neon.com/pricing)) | 1 GB e 100 CU-h por projeto | Exigiria montar mais peças de autenticação e regras |
| Cloudflare D1 | — | SQLite: perde RLS e recursos do Postgres |
| **Cloudflare R2** ([preços](https://developers.cloudflare.com/r2/pricing/)) | 10 GB, saída gratuita | Armazenamento sobe para US$ 0,0185/GB em 2027 |

Escolha: **Supabase** para Postgres e autenticação (região [São Paulo](https://supabase.com/docs/guides/platform/regions) disponível), **R2** para áudio e imagens. Backup externo diário é obrigatório desde o primeiro dado real.

## 4. E-mail

O envio embutido do Supabase é limitado a [2 mensagens por hora e só para a equipe](https://supabase.com/docs/guides/auth/auth-smtp). Cadastro público **exige SMTP próprio**.

| Serviço | Grátis | Pago |
|---|---|---|
| **Resend** ([cotas](https://resend.com/docs/knowledge-base/account-quotas-and-limits)) | 100/dia, 3.000/mês, 3 domínios | US$ 20/mês por 50 mil |
| Brevo | [300/dia](https://www.brevo.com/pricing/) | — |
| Cloudflare Email | Grátis só para endereços verificados próprios | 3.000 inclusos no Workers pago |

Para enviar a terceiros é preciso um **domínio verificado**. O subdomínio da Mireva (C-24) serve e não custa um domínio novo, mas exige criar registros no DNS dela.

## 5. Endereço no subdomínio da Mireva

| Situação do DNS | Solução |
|---|---|
| Já está na Cloudflare | Domínio próprio direto no Worker |
| Está em outro lugar | **Cloudflare Pages aceita subdomínio por CNAME**, sem mover o DNS ([documentação](https://developers.cloudflare.com/pages/configuration/custom-domains/)). As funções de Pages usam os mesmos limites de Workers ([fonte](https://developers.cloudflare.com/pages/functions/pricing/)) |
| Não quer mexer agora | Endereço gratuito do fornecedor, só para teste |

Isso remove o bloqueio que constava como dúvida. Falta você dizer onde fica o DNS.

## 6. Demais peças

| Necessidade | Escolha | Limite |
|---|---|---|
| Anti-bot | [Turnstile](https://developers.cloudflare.com/turnstile/plans/) | Grátis, até 20 widgets |
| Erros | [Sentry Developer](https://sentry.io/pricing/) | 5.000 erros/mês; filtrar dados pessoais |
| Backup | GitHub Actions agendado → R2, criptografado | Testar restauração |
| Repositório e CI | GitHub | Executores padrão são [gratuitos em repositório público](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |

## 7. Versões verificadas no npm

Phaser 4.3.0 · Next.js 16.5.3 · ts-fsrs 6.0.1 · inkjs 2.4.1 (todos MIT) · kokoro-js 1.2.1 (Apache 2.0).

**Atenção:** ts-fsrs 6 exige [Node ≥ 24](https://github.com/open-spaced-repetition/ts-fsrs). Sua máquina usa **22.23**. Atualizar na Fase 1.
