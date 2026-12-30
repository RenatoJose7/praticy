/** Da mais nova para a mais antiga. A tela Hoje mostra as três primeiras. */
export const NEWS: {
  title: string;
  text: string;
  href: string;
  link: string;
  /** Só aparece com o teste de nível publicado e sem o convite na tela. */
  needsPlacement?: boolean;
}[] = [
  {
    title: "Tutorial",
    text: "Cinco passos rápidos para conhecer o Praticy.",
    href: "/tutorial",
    link: "Ver o tutorial",
  },
  {
    title: "Teste de nível",
    text: "Em uns 10 minutos, ele escolhe por onde suas aulas começam.",
    href: "/nivel",
    link: "Abrir o teste",
    needsPlacement: true,
  },
  {
    title: "Avise um erro",
    text: "Algo quebrou? Conte o que houve e mande um print.",
    href: "/avisar",
    link: "Avisar um erro",
  },
  {
    title: "Guarda-roupa",
    text: "O mascote ganhou nove roupas, de chef a astronauta.",
    href: "/conta",
    link: "Escolher a roupa",
  },
];
