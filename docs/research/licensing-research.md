# Licenciamento

**Responsabilidade:** o que pode ser usado, sob quais condições. **Não é parecer jurídico.** **Consulta:** 2026-12-29.

## 1. Regras brasileiras relevantes ([Lei 9.610/98](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm))

- **Art. 29:** adaptar exige autorização prévia e expressa.
- **Art. 41:** proteção de 70 anos, contados de 1º de janeiro do ano seguinte à morte do autor.
- **Art. 43:** obras anônimas ou pseudônimas, 70 anos da publicação.
- **Art. 24:** direitos morais, como atribuição de autoria e integridade.

Em 1º/01/2027, no Brasil, entram em domínio público autores mortos em **1956**. Outros países têm regras próprias; os EUA usam, para obras antigas, a data de publicação. Para distribuir globalmente, a obra deve estar livre **nos dois critérios**.

## 2. Fontes

| Fonte | Situação | Cuidado |
|---|---|---|
| História **original** | Livre de terceiros | Registrar autoria e uso de IA |
| Domínio público | Texto original livre | **Tradução, prefácio, ilustração e adaptação posteriores têm direitos próprios** |
| [Project Gutenberg](https://www.gutenberg.org/policy/license.html) | Livre nos EUA; fora, verificar | Remover marca e licença ao reutilizar o texto |
| [Standard Ebooks](https://standardebooks.org/about) | Produção própria em CC0 | Confirmar domínio público no Brasil |
| [LibriVox](https://librivox.org/pages/public-domain/) | Áudio em domínio público | Verificar fora dos EUA |
| **SCP Foundation** | [CC BY-SA 3.0](https://scp-wiki.wikidot.com/licensing-guide), uso comercial permitido | **A obra derivada inteira deve ser CC BY-SA**. Imagens têm licença separada; a antiga imagem do SCP-173 não é livre |

## 3. SCP: avaliação

Viável juridicamente, **não recomendado** para começar: roteiro, falas e arte derivados poderiam ser copiados por qualquer um, com atribuição autor a autor. Além disso, o universo é muito conhecido, o que facilita spoilers.

## 4. Origem da primeira campanha

**Problema específico do seu caso:** se eu disser qual obra será adaptada, você pode conhecer ou pesquisar o final. O nome da obra **já é um spoiler**.

| Opção | Spoiler | Direitos | Qualidade |
|---|---|---|---|
| **A. Original** | Protegido | Mais simples | Exige mais trabalho autoral |
| B. Domínio público, com reestruturação profunda e origem oculta de você | Risco médio | Exige verificação | Base testada |
| C. Adaptação fiel e declarada | Alto | Exige verificação | Base testada |
| D. SCP | Alto | Compartilhamento obrigatório | Boa |

**Decisão (C-21): B.** O enredo vem de autor humano; a IA adapta para cenas, escolhas e inglês atual. O catálogo mostra "adaptada de um clássico", e os créditos citam autor e obra depois do final (T-20). O arquivo de licença do repositório público não deve citar o título fora de `sealed/`.

### Autores para triagem (opção B)

Lista de **autores**, sem indicar obra nem enredo. As datas são de conhecimento geral e devem ser verificadas título a título.

| Autor | Morte | Gêneros |
|---|---|---|
| Edgar Allan Poe | 1849 | mistério, horror psicológico |
| Arthur Conan Doyle | 1930 | investigação |
| H. G. Wells | 1946 | ficção científica |
| O. Henry | 1910 | cotidiano, reviravolta |
| Katherine Mansfield | 1923 | drama, relações |
| M. R. James | 1936 | sobrenatural |
| Susan Glaspell | 1948 | drama investigativo |

A obra escolhida ficaria só na documentação lacrada da campanha.

## 5. Dados, código e recursos

| Recurso | Licença | Obrigação |
|---|---|---|
| Wiktionary/Kaikki | CC BY-SA + GFDL | Atribuição e mesma licença nos derivados; isolar |
| OEWN, OpenWordNet-PT | CC BY 4.0 | Atribuição |
| CEFR-J | Uso livre com citação | Citar conforme o repositório |
| Kokoro | Apache 2.0 | Manter aviso |
| Piper | GPL-3.0+; vozes sem garantia | Só ferramenta offline, se usado |
| Kenney | CC0 | Nenhuma |
| CEFR (descritores) | Direitos reservados | Redação própria |

## 6. Direitos por tipo de material

**[L]** está na lei ou na licença lida · **[I]** interpretação técnica nossa · **[J]** pendente de advogado.

| Material | Situação |
|---|---|
| História adaptada | Obra livre pode ser adaptada [L]. A adaptação nova tem proteção própria [L]; quanto dela vale se feita por IA: [J] |
| Tradução de obra livre | A tradução tem direito próprio e prazo próprio [L]. Partir **sempre do original**, nunca de tradução em português [I] |
| Glosas e traduções nossas | Feitas por nós ou por IA; não copiar dicionário [I] |
| Arte gerada por IA | Uso conforme os termos da ferramenta [I]; proteção no Brasil [J] |
| Voz sintética | Kokoro: pesos Apache 2.0 [L]. O áudio final não parece alcançado pela GPL do espeak-ng, que é ferramenta [I]; confirmar [J] |
| Voz clonada ou imitada de pessoa | **Proibido no projeto**, mesmo se a ferramenta permitir |
| Voz humana contratada | Autorização escrita: uso, prazo, território, comercial e uso em IA |
| Base lexical CC BY-SA | Atribuir e manter a licença nos dados derivados [L]; efeito sobre o pacote do jogo [J]. Por isso fica em arquivo separado |
| Textos do aluno | Continuam sendo dele; termos pedem só o uso necessário para prestar o serviço [I] |
| Repositório público sem licença | Outros podem ver e fazer fork no GitHub, mas não ganham licença de uso [I] (P-14) |

## 7. Ficha obrigatória por recurso

```yaml
id: audio.door-creak-01
source_url: ...
author: ...
license: CC0-1.0
commercial_use: true
derivatives: true
share_alike: false
ai_generated: { used: false, tool: null }
verified_by: ...
verified_at: 2026-12-29
evidence: licenses/audio.door-creak-01.pdf
```

A publicação é **bloqueada** se algum recurso não tiver ficha válida.

## 8. Validação jurídica necessária

Efeito do compartilhamento obrigatório sobre conteúdo compilado; proteção de arte gerada por IA; domínio público fora do Brasil; uso do espeak-ng em produção de áudio.
