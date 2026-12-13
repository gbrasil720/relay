import { createFileRoute } from "@tanstack/react-router";

// Sign-in lives on the static /entrar page; this keeps old links working.
export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    window.location.replace(`/entrar${window.location.search}`);
  },
});
