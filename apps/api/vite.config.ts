import { defineConfig } from "vite";

// Pacote único para Workers. `webworker` recusa módulos do Node por engano.
export default defineConfig({
  ssr: { target: "webworker", noExternal: true },
  build: { target: "es2023", minify: false },
});
