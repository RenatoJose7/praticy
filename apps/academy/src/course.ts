/** Unidades previstas, na ordem. Fonte: docs/requirements/curriculum-a1-b1.md. */
export const COURSE = {
  A1: {
    name: "Do zero (A1)",
    units: [
      ["Apresentar-se", "Primeiro contato com um colega estrangeiro"],
      ["Pessoas e família", "Mostrar fotos a um amigo"],
      ["Minha rotina", "Combinar um horário que sirva aos dois"],
      ["Casa e lugares", "Achar algo no apartamento de um amigo"],
      ["Comprar", "Comprar em uma loja pequena"],
      ["Comer fora", "Pedir em um café"],
      ["Trabalho e estudo", "Explicar o que faz e o que sabe fazer"],
      ["Mover-se na cidade", "Chegar a um endereço"],
      ["Agora", "Avisar o que está acontecendo"],
      ["Ontem", "Contar o fim de semana"],
      ["Planos", "Convidar e combinar"],
      ["Um dia com visitante", "Receber alguém por um dia"],
    ],
  },
  /** Sem unidades planejadas ainda: a trilha aparece trancada. */
  A2: { name: "Básico (A2)", units: [] },
  B1: {
    name: "Intermediário (B1)",
    units: [
      ["Experiências", "Conhecer alguém em um evento"],
      ["Há quanto tempo", "Explicar sua trajetória no trabalho"],
      ["Contar uma história", "Algo estranho que aconteceu"],
      ["Descrever função e projeto", "Explicar o trabalho a quem não é da área"],
      ["E-mails claros", "Pedir algo por e-mail"],
      ["Reuniões: opinar e discordar", "Escolher entre duas propostas"],
      ["Relatar problema e solução", "Algo falhou e é preciso avisar"],
      ["Viagem com imprevisto", "Voo cancelado"],
      ["Serviços e reclamação", "Pedir reembolso"],
      ["Saúde e recomendações", "Consulta e conselhos"],
      ["Causas e consequências", "Por que algo mudou na cidade"],
      ["Hipóteses", "E se eu mudasse de cidade?"],
      ["Notícias e voz passiva", "Comentar uma notícia"],
      ["Discurso indireto", "Repassar um recado"],
      ["Explicar como algo funciona", "Mostrar um aplicativo a um familiar"],
      ["Tutorial e instruções", "Escrever um passo a passo"],
      ["Entrevista", "Entrevista de emprego"],
      ["Defender uma proposta", "Convencer um grupo"],
    ],
  },
  B2: { name: "Intermediário avançado (B2)", units: [] },
} as const satisfies Record<
  string,
  { name: string; units: readonly (readonly [string, string])[] }
>;
export type CourseLevel = keyof typeof COURSE;
export const isCourseLevel = (level: string | undefined): level is CourseLevel =>
  level !== undefined && Object.hasOwn(COURSE, level);
export const unitId = (level: CourseLevel, index: number) =>
  `${level}-${String(index + 1).padStart(2, "0")}`;
