# Estratégia de testes

**Responsabilidade:** o que se testa, como e quando. Critérios em [acceptance-criteria.md](../requirements/acceptance-criteria.md).

## 1. Camadas

| Camada | Ferramenta | Foco |
|---|---|---|
| Regras puras | Vitest + testes por propriedade | Domínio, recomendação, condições narrativas |
| Contratos | Zod + Vitest | Entrada e saída da API e da IA |
| Banco | Supabase local | RLS com dois usuários, unicidade, exclusão |
| Conteúdo | Validadores próprios | Currículo, campanhas, licenças |
| Integração | Vitest | API com IA simulada |
| Ponta a ponta | Playwright | Jornadas essenciais |
| Segurança | Vitest + Playwright | Cenários do [modelo de ameaças](../security/threat-model.md); dependências vulneráveis na CI |
| Desempenho | Lighthouse, medição no aparelho | Orçamentos de peso, quadros, CPU por rota |
| Responsividade | Playwright em 360, 768 e 1280 px, retrato e paisagem | Telas principais e diálogo com teclado aberto |
| Acessibilidade | axe + manual | Telas principais |
| IA | Avaliação própria | [ai-evaluation.md](ai-evaluation.md) |
| Narrativa | Explorador + leitores | [narrative-validation.md](narrative-validation.md) |
| Pedagogia | Estudo com usuário | [pedagogical-validation.md](pedagogical-validation.md) |

## 2. Propriedades que devem valer sempre

- Reprocessar com o mesmo retrato, eventos, ajustes, versão e data de referência dá o mesmo estado (AC-15).
- Compactar não muda o estado (AC-24).
- A soma das cotas concedidas nunca passa de `G` (AC-26).
- Evento repetido não muda nada.
- Reconhecimento, sozinho, nunca leva a "Demonstrado". Compreensão de material inédito não é reconhecimento treinado (AC-38).
- O tempo, sozinho, nunca rebaixa estado.
- Evento `uncertain` nunca reduz domínio.
- Nenhuma ação inválida altera o estado narrativo.
- Todo estado alcançável tem ação ou é final.

## 3. Jornadas ponta a ponta

1. Entrar → sessão → responder → ver progresso.
2. Jogar o episódio-teste inteiro com IA.
3. O mesmo, com IA desligada.
4. Erro no jogo → recomendação na Academy → exercício → revisão.
5. Trocar de aparelho no meio da cena.
6. Dois aparelhos ao mesmo tempo (conflito).
7. Exportar e excluir a conta.
8. Atingir a cota.
9. Usar tudo em uma conta sem IA.
10. Responder na Academy sem rede e reconectar.

## 4. Falhas simuladas

Cada motivo de IA indisponível; restauração de backup com conta excluída; versão de campanha retirada; rede caindo após o envio; banco pausado; recurso ausente; save antigo.

## 5. Quando

| Momento | Execução | Meta |
|---|---|---|
| Local | Arquivos afetados | < 10 s |
| Pull request | Tudo, exceto IA real | < 8 min |
| Mudança de prompt ou modelo | Avaliação de IA | Sob comando, com custo previsto |
| Antes de marco | Manual, aparelhos reais, restauração | Lista |

A CI **nunca** chama IA real por padrão: seria instável e gastaria cota.

## 6. Dados

Só fictícios. Datas são controladas pelo teste, pois o cálculo depende da data de referência. O segredo do episódio-teste contém marcadores únicos; a busca por eles em rede, logs e pacotes é automática (AC-08).
