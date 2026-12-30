import { type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Router } from "wouter";
import { applyTheme } from "./theme.ts";

export function mountApp(base: string, app: ReactNode): void {
  applyTheme();
  createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
      <Router base={base}>{app}</Router>
    </StrictMode>,
  );
}
