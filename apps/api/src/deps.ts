import type { Provider } from "@praticy/ai-gateway";
import type { Content } from "@praticy/content";
import type { Store } from "@praticy/database";
import type { Context } from "hono";
import type { AuthProvider } from "./auth/provider.ts";

export type AppDeps = {
  store: Store;
  content: Content;
  auth: AuthProvider;
  google?: { clientId: string; clientSecret: string; fetcher?: typeof fetch };
  /** Sem provedor, tudo funciona sem IA. */
  ai?: Provider;
  /** Endereço público exato, usado na verificação de `Origin`. */
  origin: string;
  /** Mistura no hash de IP e e-mail do limite de tentativas. */
  rateLimitSecret: string;
  clientIp: (c: Context) => string;
  /** Arquivos das aplicações. Ausente quando outro servidor os entrega. */
  assets?: (request: Request) => Promise<Response>;
  log?: (entry: Record<string, unknown>) => void;
};
