import { createContext } from "@relay/api/context";
import { handleSesWebhook } from "@relay/api/modules/ses/webhook";
import { appRouter } from "@relay/api/routers/index";
import { auth } from "@relay/auth";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

const STATIC_PAGES = {
  "/": "/lp/",
  "/privacidade": "/lp/privacidade",
  "/entrar": "/lp/acesso",
  "/criar-conta": "/lp/acesso",
  "/link-enviado": "/lp/acesso",
  "/convite": "/lp/acesso",
};

type Env = { ASSETS: { fetch: typeof fetch } };
type WorkerContext = { waitUntil: (task: Promise<unknown>) => void };

export default {
  fetch(request: Request, env: Env, worker: WorkerContext) {
    const url = new URL(request.url);

    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/api/auth/")) return auth.handler(request);
    if (url.pathname === "/webhooks/ses") return handleSesWebhook(request);
    if (url.pathname.startsWith("/trpc/")) {
      return fetchRequestHandler({
        endpoint: "/trpc",
        router: appRouter,
        req: request,
        createContext: () =>
          createContext({
            context: { request },
            defer: (task) => worker.waitUntil(task),
          }),
      });
    }

    // Static pages outside the SPA (apps/web/lp).
    const page = STATIC_PAGES[url.pathname as keyof typeof STATIC_PAGES];
    if (page) {
      return env.ASSETS.fetch(new URL(page, url), { headers: request.headers });
    }
    return env.ASSETS.fetch(request);
  },
};
