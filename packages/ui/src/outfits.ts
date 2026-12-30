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

/** Na ordem em que aparecem para escolher. */
export const OUTFITS: [Outfit, string][] = [
  ["none", "Ao natural"],
  ["chef", "Chef"],
  ["detective", "Detetive"],
  ["astronaut", "Astronauta"],
  ["pajama", "Pijama"],
  ["pirate", "Pirata"],
  ["wizard", "Mago"],
  ["king", "Rei"],
  ["caipira", "Caipira"],
  ["builder", "Obra"],
];
const KEY = "praticy:outfit";

export function readOutfit(): Outfit {
  const saved = localStorage.getItem(KEY);
  return OUTFITS.find(([name]) => name === saved)?.[0] ?? "none";
}
export function writeOutfit(outfit: Outfit): void {
  localStorage.setItem(KEY, outfit);
}
