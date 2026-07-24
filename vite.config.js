import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Para publicar no GitHub Pages, descomente e ajuste para o nome do repositório:
// base: "/controlador-de-faturas/",
export default defineConfig({
  plugins: [react()],
});
