import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 3001,
    proxy: { "/trpc": "http://localhost:3000" },
  },
  build: {
    rollupOptions: {
      input: { main: "index.html", lp: "lp/index.html" },
    },
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    {
      // Mirrors the worker: "/" is the static landing in lp/index.html.
      name: "landing",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === "/" || req.url?.startsWith("/?")) {
            req.url = req.url.replace("/", "/lp/index.html");
          }
          next();
        });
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
