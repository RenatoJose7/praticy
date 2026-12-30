import { type ProblemReport, ReportRequest, ResolveReportRequest } from "@praticy/contracts";
import { StoreError } from "@praticy/database";
import type { Context, Hono, MiddlewareHandler } from "hono";
import { z } from "zod";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";
import { readBody } from "./http.ts";
import type { SessionEnv } from "./session.ts";

/** Avisos de problema: qualquer conta envia, só a administração lê. */
export function reportRoutes(
  api: Hono<SessionEnv>,
  deps: AppDeps,
  account: MiddlewareHandler<SessionEnv>,
  admin: MiddlewareHandler<SessionEnv>,
): void {
  const { store } = deps;
  const translate = (error: unknown): never => {
    if (error instanceof StoreError) {
      if (error.reason === "too_soon")
        throw new ApiError(
          "RATE_LIMITED",
          "Você avisou há pouco. Dá para enviar um aviso a cada 3 minutos, até 20 por dia.",
        );
      if (error.reason === "not_found") throw new ApiError("NOT_FOUND");
    }
    throw error;
  };
  const idOf = (c: Context) => {
    const id = z.uuid().safeParse(c.req.param("id"));
    if (!id.success) throw new ApiError("NOT_FOUND");
    return id.data;
  };

  api.post("/reports", account, async (c) => {
    const report = await readBody(c, ReportRequest);
    const device = (c.req.header("user-agent") ?? "").slice(0, 300);
    await store.createReport(c.get("account").id, { ...report, device }).catch(translate);
    return c.body(null, 201);
  });

  api.get("/admin/reports", account, admin, async (c) =>
    c.json((await store.listReports(c.get("account").id)) satisfies ProblemReport[]),
  );
  api.get("/admin/reports/:id/screenshot", account, admin, async (c) => {
    const image = await store.readScreenshot(c.get("account").id, idOf(c));
    if (!image) throw new ApiError("NOT_FOUND");
    const bytes = Uint8Array.from(atob(image), (char) => char.charCodeAt(0));
    return c.body(bytes, 200, { "content-type": "image/jpeg" });
  });
  api.put("/admin/reports/:id", account, admin, async (c) => {
    const { resolved } = await readBody(c, ResolveReportRequest);
    await store.resolveReport(c.get("account").id, idOf(c), resolved).catch(translate);
    return c.body(null, 204);
  });
}
