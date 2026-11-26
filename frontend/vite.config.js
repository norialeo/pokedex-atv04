import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" gera caminhos relativos: o dist/ funciona na raiz (Vercel)
// e também numa subpasta (GitHub Pages).
export default defineConfig({
  base: "./",
  plugins: [react()],
});
