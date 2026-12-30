# Requisitos funcionais

**Responsabilidade:** lista rastreável. **Fase** refere-se ao [roadmap](../roadmap/implementation-roadmap.md). A fase é aquela em que o requisito fica completo; a fatia vertical usa versões reduzidas. **P**: M (obrigatório), D (desejável), F (futuro).

## Conta e plataforma

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-001 | Cadastro com e-mail, verificação e recuperação de senha | M | 1 |
| FR-002 | Uma conta e uma sessão para Academy e Stories | M | 1 |
| FR-003 | Declaração de maioridade e aferição de idade plugável | M | 1/8 |
| FR-004 | Perfil, preferências e tempo diário | M | 1 |
| FR-005 | Encerrar sessões, exportar dados, excluir conta | M | 1 |
| FR-006 | Papéis `learner`, `editor`, `admin` | M | 1 |
| FR-007 | Abertura do cadastro controlada por configuração | M | 1 |

## Academy

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-101 | Nivelamento por competência com confiança | M | 3 |
| FR-102 | Sessão diária montada por tempo e estado | M | 3 |
| FR-103 | "Por que isto?" em toda recomendação | M | 3 |
| FR-104 | Navegação livre por nível, módulo, unidade e aula | M | 3 |
| FR-105 | Tipos de exercício do PRD, seção 4 | M | 2/3 |
| FR-106 | Respostas alternativas e estado "incerto" | M | 2 |
| FR-107 | Contestar correção e reportar problema | M | 3 |
| FR-108 | Escrita com feedback classificado e reescrita | M | 3 |
| FR-109 | Gravação, comparação e transcrição local | M | 3 |
| FR-110 | Tutor contextual por texto | M | 3 |
| FR-111 | Avaliação por unidade sem tutor | M | 3 |
| FR-112 | Repetição só dos objetivos pendentes | M | 3 |
| FR-113 | Retenção em 7 e 30 dias | M | 3 |
| FR-114 | Metas, XP e sequência semanal | D | 3 |
| FR-115 | Trilhas profissionais | D | 7 |
| FR-116 | Níveis incompletos rotulados, com cobertura e estado (piloto, validado) | M | 3 |
| FR-117 | Ponte A2: diagnóstico e minimódulos | M | 3 |
| FR-118 | Percepção de pares mínimos com várias vozes | M | 3 |
| FR-119 | Fila de respostas sem rede para a sessão já carregada | D | 3 |

## Vocabulário

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-201 | Item por sentido, com contexto de origem | M | 2 |
| FR-202 | Revisão com FSRS, compreensão e produção separadas | M | 2 |
| FR-203 | Editar, suspender e excluir item | M | 2 |
| FR-204 | Adicionar a partir de Stories ou da Academy | M | 4 |
| FR-205 | Exportar vocabulário em CSV | D | 7 |

## Stories

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-301 | Catálogo com premissa, faixa, duração e avisos, sem spoiler | M | 4 |
| FR-302 | Exploração por teclado, mouse e toque | M | 4 |
| FR-303 | Cenas ilustradas e quadros narrativos | M | 4 |
| FR-304 | Diálogo fixo, por opções e livre | M | 4 |
| FR-305 | Repetir fala, volume, velocidade, voz ligada ou desligada | M | 4 |
| FR-306 | Dicionário contextual com expressões | M | 4 |
| FR-307 | Tradução integral sob pedido | D | 4 |
| FR-308 | Modos de correção imersivo, equilibrado e intensivo | M | 4 |
| FR-309 | Salvamento automático, retomada e troca de dispositivo | M | 4 |
| FR-310 | Variantes linguísticas com os mesmos fatos | M | 5 |
| FR-311 | Campanha concluível sem IA | M | 4 |
| FR-312 | Diário de fatos percebidos | D | 5 |
| FR-313 | Módulos opcionais: documento, e-mail, terminal simulado | D | 5+ |
| FR-314 | Resumo linguístico por capítulo | M | 6 |

## Learning Engine

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-401 | Receber eventos idempotentes das duas aplicações | M | 2 |
| FR-402 | Estado recalculável na janela de 12 meses | M | 2 |
| FR-403 | Abrir e fechar dificuldades recorrentes | M | 2 |
| FR-404 | Seis dimensões com confiança | M | 2 |
| FR-405 | Recomendar com justificativa | M | 2 |
| FR-407 | Compactar eventos com retrato e baldes | M | 7, antes de 12 meses |
| FR-406 | Levar evidência de Stories à Academy | M | fatia/6 |

## IA

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-501 | Trocar provedor por configuração | M | 1 |
| FR-502 | Validar toda saída por esquema e regra | M | 1 |
| FR-503 | Cotas por usuário, função e globais, com divisão justa | M | 1/2 |
| FR-504 | Desligar IA por função | M | 1 |
| FR-505 | Alternativa sem IA em cada função | M | 1 |

## Administração

| ID | Requisito | P | Fase |
|---|---|---|---|
| FR-601 | Publicar e reverter versão de conteúdo | M | 2 |
| FR-602 | Fila de relatos pedagógicos | M | 3 |
| FR-603 | Consumo e limites de IA | M | 3 |
| FR-604 | Bloquear usuário | M | antes da 1ª conta de terceiros |
| FR-605 | Registro de auditoria | M | 1 |
| FR-606 | Ocultar spoilers por padrão no painel | M | 5 |
