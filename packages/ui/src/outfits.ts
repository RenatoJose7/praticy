import type { StudyPlan } from "@praticy/contracts";
import astronautHat from "./art/astronaut-hat.webp";
import astronautWear from "./art/astronaut-wear.webp";
import caipiraHat from "./art/caipira-hat.webp";
import caipiraWear from "./art/caipira-wear.webp";
import chefHat from "./art/chef-hat.webp";
import chefWear from "./art/chef-wear.webp";
import detectiveHat from "./art/detective-hat.webp";
import detectiveWear from "./art/detective-wear.webp";
import kingHat from "./art/king-hat.webp";
import kingWear from "./art/king-wear.webp";
import pajamaHat from "./art/pajama-hat.webp";
import pajamaWear from "./art/pajama-wear.webp";
import pirateHat from "./art/pirate-hat.webp";
import pirateWear from "./art/pirate-wear.webp";
import wizardHat from "./art/wizard-hat.webp";
import wizardWear from "./art/wizard-wear.webp";

/** Roupas completas: uma imagem embaixo dos olhos e outra por cima. */
export const COSTUMES = {
  chef: { wear: chefWear, hat: chefHat },
  detective: { wear: detectiveWear, hat: detectiveHat },
  astronaut: { wear: astronautWear, hat: astronautHat },
  pajama: { wear: pajamaWear, hat: pajamaHat },
  pirate: { wear: pirateWear, hat: pirateHat },
  wizard: { wear: wizardWear, hat: wizardHat },
  king: { wear: kingWear, hat: kingHat },
  caipira: { wear: caipiraWear, hat: caipiraHat },
};
export type Outfit = "none" | "builder" | keyof typeof COSTUMES;

/**
 * Na ordem em que são liberadas, com o XP total de cada uma (T-76). As quatro primeiras cabem no
 * conteúdo da v1, que soma 240 XP; as outras acompanham as próximas aulas e histórias.
 */
export const OUTFITS: { name: Outfit; label: string; xp: number }[] = [
  { name: "none", label: "Ao natural", xp: 0 },
  { name: "pajama", label: "Pijama", xp: 50 },
  { name: "chef", label: "Chef", xp: 100 },
  { name: "caipira", label: "Caipira", xp: 150 },
  { name: "detective", label: "Detetive", xp: 200 },
  { name: "builder", label: "Obra", xp: 300 },
  { name: "pirate", label: "Pirata", xp: 400 },
  { name: "astronaut", label: "Astronauta", xp: 550 },
  { name: "wizard", label: "Mago", xp: 750 },
  { name: "king", label: "Rei", xp: 1000 },
];
export const totalXp = ({ stage, current, needed }: StudyPlan["experience"]) =>
  (stage - 1) * needed + current;

const KEY = "praticy:outfit";

export function readOutfit(): Outfit {
  const saved = localStorage.getItem(KEY);
  return OUTFITS.find(({ name }) => name === saved)?.name ?? "none";
}
export function writeOutfit(outfit: Outfit): void {
  localStorage.setItem(KEY, outfit);
}
/** Roupa ainda não liberada sai: outra conta no mesmo aparelho, ou escolha de antes da regra. */
export function dropLockedOutfit(xp: number): void {
  const worn = readOutfit();
  if (OUTFITS.some(({ name, xp: price }) => name === worn && price > xp)) writeOutfit("none");
}
