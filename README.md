# Praticy

Plataforma de estudo de inglês para brasileiros, com duas aplicações e uma só conta:

- **Academy:** aulas curtas, com explicação, prática e correção.
- **Stories:** histórias em que entender inglês muda o que você descobre.

O que a pessoa erra na história vira sugestão de aula, e as palavras que ela consulta voltam no painel.

> **Situação: v0.1, em construção.** Há uma aula de A1, uma de B1 e um episódio de teste. O conteúdo é produzido com IA e ainda não passou por revisão humana. Não há versão publicada.

![Painel da Academy](docs/images/academy-hoje.png)

![Episódio de teste em Stories](docs/images/stories-cena.png)

## O que já funciona

- Conta única, com exportação e exclusão dos dados.
- Painel com próxima aula, caminho das unidades e palavras consultadas.
- Episódio com cenário em 2.5D, teclado ou toque, tradução de toda palavra e volta a conversas anteriores.
- Correção por regras fixas, com IA opcional: ela comenta o texto, mas não decide a nota nem o progresso.
- Tema claro e escuro, celular e computador, com testes de acessibilidade.

## Como é feito

| Parte | Tecnologia |
|---|---|
| Telas | React, Vite, Tailwind e Phaser |
| API | Hono, preparada para Cloudflare Workers |
| Banco e login | Supabase, com isolamento por linha (RLS) |
| Regras | TypeScript puro: motor de aprendizagem e motor narrativo |
| Testes | Vitest, Playwright e axe |

O motor narrativo roda no servidor, e o navegador recebe só a cena atual. O personagem e os cenários são desenhados por código, em [tools/art](tools/art).

As decisões, com motivos e alternativas, estão no [registro de decisões](docs/decisions/decision-log.md). O resto da documentação começa em [docs](docs/README.md).

## Rodar

Precisa de Node 22.18 ou mais novo e pnpm.

```bash
pnpm install
pnpm dev
```

Abra <http://localhost:4200>. O banco fica em `.data/`, só no seu computador. Nenhum e-mail é enviado: o código de ativação aparece no terminal. **A primeira conta ativada vira administradora.**

## Conferir

| Comando | O que faz |
|---|---|
| `pnpm check` | Estilo, tipos, conteúdo, segredos e testes |
| `pnpm test:e2e:install` | Baixa o navegador de teste (uma vez) |
| `pnpm test:e2e` | Jornadas em celular, tablet e computador, com acessibilidade |
| `pnpm art` | Gera de novo o personagem e a paisagem |
| `pnpm art:mail` | Gera de novo a capa dos e-mails |
| `pnpm dev:supabase` | Roda com o projeto Supabase do `.env` |
| `pnpm supabase:check` | Testa o isolamento entre contas no Supabase real |

## Desenvolvimento com IA

O código é escrito com agentes de IA, a partir de decisões e revisão de uma pessoa. Cada tarefa vira uma branch e uma PR, com testes automáticos, e só uma pessoa faz o merge. As regras dos agentes estão em [CLAUDE.md](CLAUDE.md).

**Aviso de spoiler:** as pastas `sealed/` têm a solução das histórias.

## Licença

[Todos os direitos reservados](LICENSE). O código está aberto para leitura.
