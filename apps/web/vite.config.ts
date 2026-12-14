import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const STATIC_PAGES = {
  "/": "/lp/index",
  "/privacidade": "/lp/privacidade",
  "/entrar": "/lp/acesso",
  "/criar-conta": "/lp/acesso",
  "/link-enviado": "/lp/acesso",
  "/convite": "/lp/acesso",
};

function rewriteStaticPages(req: { url?: string }, _res: unknown, next: () => void) {
  const [path, query = ""] = (req.url ?? "").split("?");
  const page = STATIC_PAGES[path as keyof typeof STATIC_PAGES];
  if (page) req.url = `${page}.html${query && `?${query}`}`;
  next();
}

export default defineConfig({
  server: {
    port: 3001,
    proxy: { "/trpc": "http://localhost:3000", "/api": "http://localhost:3000" },
  },
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        lp: "lp/index.html",
        privacidade: "lp/privacidade.html",
        acesso: "lp/acesso.html",
      },
    },
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    {
      // Mirrors the worker: the static pages in lp/ are served outside the SPA.
      name: "landing",
      configureServer(server) {
        server.middlewares.use(rewriteStaticPages);
      },
      configurePreviewServer(server) {
        server.middlewares.use(rewriteStaticPages);
      },
    },
    tailwindcss(),
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
  ],
});
