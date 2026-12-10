import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// VITE_BASE: ruta donde se publica el sitio.
//   Netlify / local  -> "/" (por defecto)
//   GitHub Pages     -> VITE_BASE=/Proyecto-B2B/ npm run build
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? "/",
  server: { host: true, allowedHosts: true },
});
