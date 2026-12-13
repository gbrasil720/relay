import { createFileRoute } from "@tanstack/react-router";

// "/" is the static landing (lp/index.html), served outside the SPA.
// A client-side navigation here reloads so the worker can serve it.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    window.location.replace("/");
  },
});
