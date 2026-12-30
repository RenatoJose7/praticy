import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { UserConfig } from "vite";

/** Configuração comum: cada aplicação vive em seu caminho, no mesmo endereço. */
export function appConfig(name: "academy" | "stories" | "admin"): UserConfig {
  return {
    base: `/${name}/`,
    plugins: [react(), tailwindcss()],
    // Tudo como arquivo próprio: a CSP não aceita fonte embutida em data:.
    build: { assetsInlineLimit: 0 },
  };
}
