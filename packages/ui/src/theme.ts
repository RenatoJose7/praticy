export type Theme = "light" | "dark" | "system";
const KEY = "praticy:theme";

export function readTheme(): Theme {
  const saved = localStorage.getItem(KEY);
  return saved === "system" || saved === "dark" ? saved : "light";
}

export function writeTheme(theme: Theme): void {
  localStorage.setItem(KEY, theme);
  applyTheme();
}

export function applyTheme(): void {
  document.documentElement.dataset.theme = readTheme();
}
