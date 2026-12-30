import { createStore } from "./rpc-store.ts";
import {
  type AccountRow,
  MAX_EVENTS,
  type NewEvent,
  type Store,
  StoreError,
  toAccount,
  toStoreError,
} from "./store.ts";

export type SupabaseConfig = { url: string; publishableKey: string; secretKey: string };

/** Acesso ao Supabase por HTTP, sem conexão TCP nem biblioteca: serve ao Worker. */
export function createPostgrestStore(config: SupabaseConfig, fetcher: typeof fetch = fetch): Store {
  const base = `${config.url}/rest/v1`;

  async function call(path: string, init: RequestInit): Promise<unknown> {
    let res: Response;
    try {
      res = await fetcher(`${base}${path}`, { ...init, signal: AbortSignal.timeout(8000) });
    } catch {
      throw new StoreError("failed", "database unreachable");
    }
    const text = await res.text();
    if (!res.ok) throw toStoreError(text);
    return text ? JSON.parse(text) : null;
  }
  const asServer = {
    apikey: config.secretKey,
    "content-type": "application/json",
  };

  async function profile(accessToken: string) {
    const rows = (await call(
      "/profile?select=id,display_name,status,ai_access,preferences(*),user_role(role)&limit=1",
      { headers: { apikey: config.publishableKey, authorization: `Bearer ${accessToken}` } },
    )) as AccountRow[];
    return rows[0] ?? null;
  }

  const store = createStore({
    rpc: (name, args) =>
      call(`/rpc/${name}`, { method: "POST", headers: asServer, body: JSON.stringify(args) }),
    ownAccount: ({ accessToken }) => profile(accessToken),
    ownEvents: async ({ accessToken }) =>
      (await call(`/learning_event?select=body&order=occurred_at.desc&limit=${MAX_EVENTS}`, {
        headers: { apikey: config.publishableKey, authorization: `Bearer ${accessToken}` },
      })) as { body: NewEvent }[],
    flags: async () =>
      (await call("/feature_flag?select=key,value", { headers: asServer })) as {
        key: string;
        value: boolean;
      }[],
  });
  store.readAccountByToken = async (token) => {
    const row = await profile(token);
    return row ? toAccount(row) : null;
  };
  return store;
}
