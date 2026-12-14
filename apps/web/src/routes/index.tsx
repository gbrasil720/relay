import { createFileRoute } from "@tanstack/react-router";

// "/" is the static landing (lp/index.html), served outside the SPA.
// A client-side navigation here reloads so the worker can serve it.
export const Route = createFileRoute("/")({
  // Skips preloads: hovering a link must not leave the page.
  beforeLoad: ({ preload }) => {
    if (!preload) window.location.replace("/");
  },
});
