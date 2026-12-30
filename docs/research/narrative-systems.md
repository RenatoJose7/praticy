# Sistemas narrativos

**Responsabilidade:** comparar formatos e justificar a escolha. Especificação em [narrative-engine.md](../architecture/narrative-engine.md).

## 1. Critérios

1. Validar automaticamente finais alcançáveis e condições impossíveis.
2. **Não enviar segredos ao navegador.**
3. Metadados por fala: áudio, variantes de nível, glosas, fatos.
4. Salvamento que sobrevive a atualização de conteúdo.
5. Escrita confortável.

## 2. Comparação

| Opção | Pontos fortes | Pontos fracos | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|
| **Ink** + [inkjs](https://github.com/y-lohse/inkjs) (MIT, 2.4.1) | Escrita excelente, maduro, roda em JS | É linguagem com lógica: análise exaustiva é difícil. JSON compilado contém tudo. inkjs costuma ficar [uma versão atrás](https://github.com/inkle/ink) | ◐ | ◐ | ◐ | ◐ | ● |
| **Yarn Spinner** (MIT) | Bom para diálogo e localização | Documentação centrada em Unity, Godot e Unreal | ◐ | ◐ | ● | ◐ | ● |
| **Twine** | Rápido para protótipo | Voltado a HTML autônomo; versionamento ruim | ○ | ○ | ○ | ○ | ● |
| **JSON puro** | Simples de validar | Ruim de escrever | ● | ● | ● | ● | ○ |
| **YAML próprio com esquema** | Declarativo, validável, metadados livres | Exige construir interpretador e ferramentas | ● | ● | ● | ● | ◐ |
| XState | Estados formais | Conteúdo não é código; verboso | ◐ | ◐ | ○ | ◐ | ○ |

● atende · ◐ parcial · ○ não atende. São **avaliações nossas**, baseadas em documentação, não em protótipo.

## 3. Recomendação

**Formato próprio em YAML, com condições declarativas e sem código embutido**, compilado para JSON validado (T-05).

A razão decisiva: se as condições só combinam comparações de variáveis finitas, um programa pode **explorar os estados e verificar** que todo final é alcançável. Com scripts livres, não.

**Custo honesto:** abrimos mão de um editor pronto. Mitigação: escopo mínimo da linguagem e visualizador de grafo gerado automaticamente.

**Ponto de reversão:** na fatia vertical, escrever a mesma cena em Ink e no formato próprio. Se escrever no próprio for claramente pior, usar Ink para diálogo e manter os dados próprios para estado e segredos (H-08).

## 4. Ramificação controlada

Estrutura em **rombo**: abre, tem consequências, converge.

- Convergência preserva variáveis; o evento comum lê o passado.
- Orçamento por campanha: até ~20 variáveis persistentes, 3 a 5 finais, no máximo 2 ramos longos simultâneos.
- Toda omissão possível precisa de consequência escrita, ainda que silenciosa.

## 5. Compreensão como mecânica

Modelo: **fatos** e **percepções**.

- O motor registra que o jogador foi *exposto* ao fato F1 (ouviu uma fala).
- Só registra *percebeu* quando ele **age** com base no fato: confronta, escolhe, escreve.
- O sistema não pergunta "você entendeu?". A oportunidade de usar o fato aparece na cena.
- Não perceber leva a outro caminho válido, sem mensagem de erro.

## 6. NPC com LLM: o que a pesquisa mostra

- Instrução no prompt **não** segura segredo: em um teste com 30 prompts, 3 fizeram o NPC revelar o que devia esconder ([arXiv 2508.19288](https://arxiv.org/html/2508.19288v1), preprint).
- O que funciona melhor é **limitar o que o modelo vê** ([arXiv 2610.17327](https://arxiv.org/pdf/2610.17327), preprint).

Regra adotada: **o segredo nunca entra no prompt.** O modelo recebe apenas os fatos já liberados e, se necessário, "você evita falar do assunto X".
