# Direção de arte

**Responsabilidade:** requisitos visuais, produção e licenças. O estilo final de cada campanha depende da sua escolha.

## 1. Confirmado

2D; cenário em pixel art 2.5D, visto de lado (C-33); cenas ilustradas em primeira pessoa; momentos cinematográficos.

## 2. Problema central

Misturar pixel art com ilustração pode parecer dois jogos. Unificar por: **mesma paleta por campanha**, mesma direção de luz, mesma textura de granulação e transições sempre pelo mesmo gesto.

## 3. Especificação técnica

| Item | Valor inicial |
|---|---|
| Resolução interna do cenário | 960 × 216, escala inteira |
| Profundidade | Parede, móveis, piso e primeiro plano andam em ritmos diferentes |
| Personagem | 64 × 72 px; parado, de lado, de costas e de frente, com 8 quadros cada. Cor chapada em três tons e contorno escuro |
| Ilustração | 1920 × 1080, com recorte seguro para retrato |
| Retratos | 4 a 6 expressões por personagem central |
| Formatos | PNG para pixel art; WebP ou AVIF para ilustração |
| Cenário | Modelado em `tools/art/*.glsl` e gerado por `pnpm art stage` |

## 4. Produção

| Opção | Custo | Consistência | Risco |
|---|---|---|---|
| Pacotes prontos | Baixo | Alta dentro do pacote | Aparência comum; licença a conferir |
| Artista contratado | Alto | Alta | Orçamento; exige contrato de cessão |
| IA generativa | Baixo | **Baixa** entre imagens | Direitos incertos, retoque necessário |
| Você mesmo | Tempo | Média | Tira tempo de estudo |

**Recomendação:** episódio-teste com pacote licenciado e poucas ilustrações provisórias. Só depois de validar a diversão, decidir o investimento. No repositório público, muitos pacotes **proíbem redistribuir os arquivos**: escolher só licenças que permitam ou manter os arquivos fora do Git. Não contratar nem comprar nada agora.

## 5. Volume

A primeira campanha, de 90 a 150 min no [GDD](../requirements/stories-gdd.md), pede, como ordem de grandeza (H-17): 3 a 5 mapas, 10 a 15 ilustrações e 4 a 6 personagens com retratos. **É provavelmente o maior custo do projeto**, acima da programação.

## 6. Manifesto

Todo arquivo registra: ID, origem, autor, licença, URL, data, alterações e se houve IA. Sem manifesto, a CI bloqueia ([licensing-research.md](../research/licensing-research.md)).

## 7. Spoilers

O artista recebe a descrição do necessário, não o roteiro. Você aprova estilo em **material neutro**, nunca em cenas da campanha.
