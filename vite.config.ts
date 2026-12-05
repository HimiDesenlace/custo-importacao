import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// O app é publicado em https://himidesenlace.github.io/custo-importacao/ (GitHub Pages),
// então tudo é servido a partir de /custo-importacao/, inclusive no preview e nos testes E2E.
const base = "/custo-importacao/";

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Custo de Importação",
        short_name: "Custo Import.",
        description: "Estimador didático de custo de importação (valor aduaneiro, II, IPI, PIS, COFINS e ICMS) em React + TypeScript.",
        lang: "pt-BR",
        start_url: base,
        scope: base,
        display: "standalone",
        theme_color: "#0f766e",
        background_color: "#ffffff",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,json,woff2}"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // O kit (kit-ui-portfolio) chega por link local; o dedupe garante uma única cópia do React.
  resolve: { dedupe: ["react", "react-dom"] },
  test: {
    include: ["test/**/*.test.ts"],
    coverage: { provider: "v8", include: ["src/lib/**/*.ts"], reporter: ["text", "json-summary"], thresholds: { lines: 85 } },
  },
});
