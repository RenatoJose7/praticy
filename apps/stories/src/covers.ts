import lobby from "./art/lobby.webp";

const files = import.meta.glob<string>("./art/cover-*.webp", { eager: true, import: "default" });

/** Capa pelo ID da história. Desenhos em tools/art/covers.ts; sem um próprio, o saguão. */
export const coverOf = (storyId: string) => files[`./art/cover-${storyId}.webp`] ?? lobby;
