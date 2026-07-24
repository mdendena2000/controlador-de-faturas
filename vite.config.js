import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// O base path do GitHub Pages é injetado automaticamente pelo workflow
// (.github/workflows/deploy.yml) via flag --base no build.
// Para build manual destinado ao Pages: npm run build -- --base=/NOME_DO_REPO/
export default defineConfig({
  plugins: [react()],
  base: "https://mdendena2000.github.io/controlador-de-faturas/",
});
