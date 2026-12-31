/** Traços de 24 × 24, desenhados aqui. */
export const NEWS_ICONS = {
  book: "M12 7v13M12 7C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 2 2-2 5-2.5 8.5-2V5C17 4.5 14 5 12 7Z",
  target:
    "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  flag: "M5 21V4M5 4.5h13l-3 4.5 3 4.5H5",
  pencil: "M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19 4 20ZM14 6.5l3.5 3.5",
  shirt: "M8.5 4 3.5 7l2 4L8 10v10h8V10l2.5 1 2-4-5-3a3.5 3.5 0 0 1-7 0Z",
};

/** Novidades primeiro; avisar erro fica sempre entre as visíveis. A tela Hoje mostra as três primeiras. */
export const NEWS: {
  title: string;
  text: string;
  href: string;
  icon: keyof typeof NEWS_ICONS;
  /** Só aparece com o teste de nível publicado e sem o convite na tela. */
  needsPlacement?: boolean;
}[] = [
  {
    title: "Correção por IA",
    text: "Agora para todos. O que você escreve vai para a OpenAI, sem seu nome.",
    href: "/conta",
    icon: "pencil",
  },
  {
    title: "Roupas por XP",
    text: "Aulas e histórias agora liberam roupas para o mascote.",
    href: "/guarda-roupa",
    icon: "shirt",
  },
  {
    title: "Avise um erro",
    text: "Algo quebrou? Conte o que houve e mande um print.",
    href: "/avisar",
    icon: "flag",
  },
  {
    title: "Tutorial",
    text: "Cinco passos rápidos para conhecer o Praticy.",
    href: "/tutorial",
    icon: "book",
  },
  {
    title: "Teste de nível",
    text: "Em uns 10 minutos, ele escolhe por onde suas aulas começam.",
    href: "/nivel",
    icon: "target",
    needsPlacement: true,
  },
];
