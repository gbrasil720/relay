import { createFileRoute } from "@tanstack/react-router";

// Sign-in lives on the static /entrar page; this keeps old links working.
export const Route = createFileRoute("/login")({
  // Skips preloads: hovering a link must not leave the page.
  beforeLoad: ({ preload }) => {
    if (!preload) window.location.replace(`/entrar${window.location.search}`);
  },
});
