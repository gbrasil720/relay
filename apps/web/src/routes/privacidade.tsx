import { createFileRoute } from "@tanstack/react-router";

// "/privacidade" is a static page (lp/privacidade.html), served outside the SPA.
// A client-side navigation here reloads so the worker can serve it.
export const Route = createFileRoute("/privacidade")({
  // Skips preloads: hovering a link must not leave the page.
  beforeLoad: ({ preload }) => {
    if (!preload) window.location.replace("/privacidade");
  },
});
