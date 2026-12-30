import { z } from "zod";
import { MAX_SCREENSHOT } from "./limits.ts";

export const ReportRequest = z.strictObject({
  description: z.string().trim().min(10).max(2000),
  /** Só o caminho de uma das nossas telas: sem busca nem `#`, que podem levar token. */
  page: z
    .string()
    .max(200)
    .regex(/^\/(academy|stories|admin)\/[\w./-]*$/),
  /** JPEG em base64, refeito no aparelho: sem local nem data da foto. */
  screenshot: z
    .string()
    .max(MAX_SCREENSHOT)
    .regex(/^\/9j\/[A-Za-z0-9+/]+={0,2}$/)
    .optional(),
});
export type ReportRequest = z.infer<typeof ReportRequest>;

export type ProblemReport = {
  id: string;
  displayName: string;
  description: string;
  page: string;
  device: string;
  hasScreenshot: boolean;
  resolved: boolean;
  createdAt: string;
};
export const ResolveReportRequest = z.strictObject({ resolved: z.boolean() });
