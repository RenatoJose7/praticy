# Privacidade e LGPD

**Responsabilidade:** dados, finalidades, bases e pontos jurídicos. **Não é parecer jurídico nem declara conformidade.** Artigos da [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm). Consulta: 2026-12-29.

**[L]** exigência legal confirmada em texto oficial · **[I]** interpretação técnica nossa · **[J]** pendente de advogado.

## 1. Dados

| Dado | Finalidade | Base proposta (validar) | Retenção |
|---|---|---|---|
| E-mail, senha (hash) | Conta | Execução de contrato | Até a exclusão |
| Nome de exibição | Interface | Contrato | Até a exclusão |
| Respostas, teste de nível e eventos | Ensino | Contrato | Eventos: 12 meses, depois resumo por mês. Respostas: até a exclusão |
| Textos escritos | Correção | Contrato | Até a exclusão |
| Conversas com tutor e NPC | Continuidade | Contrato | 90 dias |
| IP e registros técnicos | Segurança | Legítimo interesse | 30 dias |
| Aviso de erro: texto, print, tela e navegador | Corrigir defeitos | Legítimo interesse | 90 dias |
| Voz | — | **Não coletada**; a transcrição enviada vira resposta | — |
| Amostras para melhoria | Qualidade | Consentimento separado | Prazo no pedido |

Prazos completos e motivos em [database-model, seção 8](../architecture/database-model.md).

Pode aparecer **dado sensível por acidente** (saúde, religião) em textos livres. O sistema não o solicita, avisa para não informar e não o classifica.

## 2. Direitos do titular

| Direito | Meio |
|---|---|
| Acesso e portabilidade | Exportação JSON e CSV |
| Correção | Perfil e contestação de correções |
| Eliminação | Exclusão da conta |
| Informação sobre compartilhamento | Lista de fornecedores |
| **Revisão de decisão automatizada (art. 20)** | Contestação de nível e correção, com explicação das evidências |

## 3. Fornecedores e transferência internacional

| Fornecedor | Dados | Local |
|---|---|---|
| Supabase | Conta e aprendizagem | São Paulo (verificar suboperadores) |
| Cloudflare | Tráfego e arquivos | Global |
| OpenAI (em uso, em todas as contas desde C-44) | Texto sem identificador; adendo de dados ainda **não conferido** | Fora do Brasil |
| Google (Gemini pago) | Texto sem identificador | Fora do Brasil |
| Resend | E-mail | Fora do Brasil |
| Sentry | Erros técnicos, sem texto do aluno | Fora do Brasil |
| GitHub | **Backup completo passa pelo executor** antes de ser criptografado | Fora do Brasil |

A transferência exige um mecanismo do art. 33 [L]. O prazo para incorporar as cláusulas-padrão brasileiras (Resolução CD/ANPD 19/2024) terminou em **23/08/2025**, segundo escritórios de advocacia [FS].

**Conferi os adendos de dados publicados:**

| Fornecedor | O texto cita Brasil, LGPD ou ANPD? |
|---|---|
| [Google Cloud](https://cloud.google.com/terms/data-processing-addendum) | **Sim**, com cláusulas brasileiras. Falta confirmar se alcança a chave do AI Studio |
| [Google, termos de operador](https://business.safety.google/processorterms/) | Cita a LGPD |
| [Supabase](https://supabase.com/legal/dpa) | **Não encontrei** |
| [Cloudflare](https://www.cloudflare.com/cloudflare-customer-dpa/) | **Não encontrei** |
| [Resend](https://resend.com/legal/dpa) | **Não encontrei** |
| [Sentry](https://sentry.io/legal/dpa/) | **Não encontrei** |

Hospedar em São Paulo reduz a transferência, mas não a elimina: suporte e suboperadores podem estar fora. Antes de abrir a outras pessoas, pedir a cláusula a cada fornecedor ou definir outra base com advogado [J].

## 4. Regra para IA

- Plano gratuito do Gemini: **proibido** para dados de terceiros. Os [termos](https://ai.google.dev/gemini-api/terms) permitem uso para melhoria dos produtos e leitura por revisores humanos.
- Plano pago: só o texto necessário, sem nome, e-mail ou ID, com remoção automática de padrões (e-mail, telefone, CPF).
- **Teste de saída:** textos com e-mail, telefone e CPF fictícios não podem aparecer no pedido enviado. Nomes próprios e contexto **não** são garantidos.
- A remoção automática é falha por natureza. O aviso ao usuário continua necessário.

### Familiares

A LGPD não se aplica a tratamento por pessoa física para fins **exclusivamente particulares e não econômicos** (art. 4º, I) [L]. Se o sistema fosse usado só em casa, isso poderia valer. Com cadastro público (C-18) e uso como portfólio, **não contamos com essa exceção** [J]. Todos recebem a mesma política, a mesma exclusão e nenhuma IA gratuita.

Quem administra **consegue** ler dados das contas. O painel não mostra textos deles por padrão, e a política deve dizer isso.

## 5. Menores: principal questão jurídica

O [ECA Digital](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm) vale desde 17/03/2026. O [guia da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf) presume acesso provável de menores a **jogos eletrônicos** e a **IA generativa em linguagem natural**. O produto se encaixa nos dois.

Consequências:

1. Dizer "somente 18+" não afasta a lei por si só.
2. Os termos do Gemini proíbem aplicativos provavelmente acessados por menores. **As duas regras podem se chocar.**
3. Autodeclaração não serve quando o conteúdo é impróprio para menores.

| Caminho | Vantagem | Custo |
|---|---|---|
| **A. Acesso por convite** | Reduz muito a exposição; permite validar | Adia o cadastro público |
| B. Verificação confiável de idade | Mantém o público 18+ | Custo, atrito e mais dados |
| C. Projetar para uso por adolescentes | Alinha à presunção | Refaz conteúdo e troca o provedor de IA |

**Situação:** nada foi publicado ainda. O cadastro está previsto como público (C-18), e a consulta sobre este ponto está em P-09.

Redução de dano adotada: IA só corrige textos, sem conversa livre, e com limite por pessoa (T-77); terror leve (T-19), poucos dados coletados e chave para fechar o cadastro.

## 6. Pequeno porte

A Resolução CD/ANPD 2/2022 simplifica obrigações de pequenos agentes, como registro reduzido e dispensa de encarregado, mantendo um canal de contato. Há exclusões, entre elas tratamento de alto risco. Confirmar enquadramento.

## 7. Antes do primeiro usuário externo

- [ ] Parecer sobre ECA Digital, LGPD e termos da IA (recomendado; não bloqueia, por C-18)
- [ ] Política de privacidade e termos de uso revisados
- [ ] Registro de operações de tratamento
- [ ] Contratos e cláusulas dos fornecedores verificados
- [ ] Relatório de impacto, se indicado
- [ ] Exportação, exclusão e restauração testadas
- [ ] Plano de incidente e canal do titular
- [ ] Classificação indicativa avaliada

## 8. Incidentes

Se houver risco ou dano relevante, comunicar à ANPD **e** aos titulares em **3 dias úteis** a partir do conhecimento de que dados pessoais foram afetados (LGPD art. 48; Resolução CD/ANPD 15/2024) [L]. Orientação e formulário na [página da ANPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis).

- Informações que faltarem podem ser completadas em até 20 dias úteis.
- Agente de pequeno porte tem prazo em dobro [FS]; planejar pelo prazo curto.
- Guardar registro de todo incidente, comunicado ou não, por 5 anos.
