// Copiado para _worker.js ao lado do pacote gerado pelo Vite.
import worker from "./worker.js";

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (env.APP_ORIGIN && url.origin !== env.APP_ORIGIN) {
      return Response.redirect(env.APP_ORIGIN + url.pathname + url.search, 307);
    }
    if (url.pathname.startsWith("/api/") && !env.SUPABASE_SECRET_KEY) {
      const headers = { "cache-control": "no-store" };
      if (request.method === "GET" && url.pathname === "/api/v1/config") {
        return Response.json({ signupOpen: false }, { headers });
      }
      if (request.method === "GET" && url.pathname === "/api/v1/me") {
        return Response.json(
          {
            error: { code: "UNAUTHENTICATED", message: "Entre para continuar.", retryable: false },
          },
          { status: 401, headers },
        );
      }
      return Response.json(
        {
          error: {
            code: "INTERNAL",
            message: "Prévia sem acesso ao banco de dados.",
            retryable: false,
          },
        },
        { status: 503, headers },
      );
    }

    // Cada SPA tem seu próprio index. O Pages redireciona index.html para a pasta.
    const assets = {
      fetch(req) {
        const path = new URL(req.url);
        const route = path.pathname.match(/^\/(academy|admin|stories)\/(?!assets\/)[^.]+$/);
        if (route) path.pathname = `/${route[1]}/`;
        return env.ASSETS.fetch(new Request(path, req));
      },
    };
    return worker.fetch(request, { ...env, ASSETS: assets }, ctx);
  },
};
