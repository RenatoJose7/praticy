# Experiência móvel

**Responsabilidade:** o que muda no celular. Requisitos numéricos em [NFR](../requirements/non-functional-requirements.md).

## 1. Prioridade

Academy: projetada primeiro para celular. Stories: funciona bem nos dois, com layout próprio para cada orientação.

## 2. Regras

| Tema | Decisão |
|---|---|
| Largura mínima | 360 px |
| Teclado virtual | A frase do NPC continua visível ao digitar (`visualViewport`) |
| Dicionário | Painel inferior no celular; ao lado da palavra no computador |
| Toque longo | Não usado: conflita com seleção do sistema |
| Jogo em retrato | Cena no terço superior, texto abaixo |
| Jogo em paisagem | Texto sobre a cena, com fundo sólido |
| Áreas seguras | `env(safe-area-inset-*)` |
| Áudio | Começa só após toque, por regra dos navegadores |
| Segundo plano | Salva e pausa ao perder foco |

## 3. Peso

Esta é a **referência única** dos orçamentos (H-16), em tamanho comprimido.

| Pacote | Orçamento |
|---|---|
| Academy, primeira carga | ≤ 200 KB de JavaScript |
| Stories, código com Phaser | ≤ 600 KB |
| Stories, **tudo até a primeira cena jogável** | ≤ 4 MB, incluindo o código |
| Cada cena seguinte | ≤ 3 MB, pré-carregada quando não revelar nada |
| Capítulo inteiro | ≤ 15 MB, sob demanda |
| Áudio | ~14 MB por hora em Opus 32 kbps, baixado por cena |
| Memória do canvas | ≤ 250 MB |

Só pela transferência, 4 MB levam ~3 s a 10 Mbps e **~20 s a 1,6 Mbps**. Em rede lenta, o texto e as escolhas aparecem antes da arte. Os números serão medidos na fatia, não presumidos.

O carregamento dinâmico separa o Phaser da Academy.

## 4. Aparelhos de teste

Mínimo: um Android intermediário de cerca de 4 GB de RAM, um iPhone com Safari e um computador. **Pendente:** informar quais aparelhos você tem. Emulador não mede desempenho real.

## 5. Particularidades

- Reconhecimento de voz local depende do navegador; onde falta, o microfone some e o texto permanece ([speech-technology.md](../research/speech-technology.md)).
- O Safari pode apagar dados locais de sites pouco usados. O servidor é sempre a fonte da verdade.
- Aplicativo nativo está fora do escopo.
