import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// "lucide-react" and "recharts" point at local shims (src/lib) that re-export the real
// packages, installed under the "-upstream" aliases, plus compatibility additions.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^lucide-react$/, replacement: path.resolve(import.meta.dirname, "src/lib/lucide-react.tsx") },
      { find: /^recharts$/, replacement: path.resolve(import.meta.dirname, "src/lib/recharts.tsx") },
      { find: "@", replacement: path.resolve(import.meta.dirname, "src") },
    ],
  },
  server: {
    port: 3000,
    proxy: { "/api": { target: process.env.VITE_API_PROXY ?? "http://localhost:8001", changeOrigin: true, secure: true } },
  },
});
