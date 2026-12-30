// AC-17 no Supabase real: duas pessoas fictícias, criadas e apagadas aqui.
import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import type { AuthSession, Mail } from "../apps/api/src/auth/provider.ts";
import { createSupabaseAuth } from "../apps/api/src/auth/supabase.ts";
import { createPostgrestStore, type NewEvent } from "../packages/database/src/index.ts";
import { readSupabaseConfig } from "./lib/supabase.ts";

const config = readSupabaseConfig();
/** Repete só quando a conexão nem abriu: o pedido não chegou, então nada se duplica. */
const patientFetch: typeof fetch = async (input, init) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetch(input, { ...init, signal: AbortSignal.timeout(25_000) });
    } catch (error) {
      const code = ((error as Error).cause as { code?: string } | undefined)?.code;
      if (code !== "UND_ERR_CONNECT_TIMEOUT" || attempt === 4) throw error;
    }
  }
};
const mails: Mail[] = [];
const auth = createSupabaseAuth(config, {
  fetcher: patientFetch,
  sendMail: (mail) => mails.push(mail),
});
const store = createPostgrestStore(config, patientFetch);

const folder = new URL("../packages/database/migrations/", import.meta.url);
const sql = readdirSync(folder)
  .filter((file) => file.endsWith(".sql"))
  .map((file) => readFileSync(new URL(file, folder), "utf8"))
  .join("\n");
const namesOf = (pattern: RegExp) => [...sql.matchAll(pattern)].map((m) => m[1] as string);
const tables = namesOf(/create table public\.(\w+)/g);
const functions = [
  ...sql.matchAll(/create function public\.(\w+)\(([^)]*)\) returns (\w+)/g),
].filter(([, , , returns]) => returns !== "trigger");
const readable: Record<string, string> = {
  profile: "id",
  preferences: "user_id",
  user_role: "user_id",
  consent: "user_id",
  ai_usage: "user_id",
  learning_event: "user_id",
  attempt: "user_id",
};

let failures = 0;
function check(name: string, ok: boolean, detail = ""): void {
  if (!ok) failures++;
  console.log(`${ok ? "  ok  " : " FALHA"} ${name}${ok || !detail ? "" : ` (${detail})`}`);
}
const refused = async (work: Promise<unknown>) =>
  work.then(
    () => false,
    () => true,
  );

/** Fala direto com o Supabase, como faria alguém tentando pular a API. */
async function raw(path: string, who: string | "anon" | "server", method = "GET", body?: unknown) {
  const res = await patientFetch(config.url + path, {
    method,
    headers: {
      apikey: who === "server" ? config.secretKey : config.publishableKey,
      "content-type": "application/json",
      ...(who === "anon" || who === "server" ? {} : { authorization: `Bearer ${who}` }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const json = (await res.json().catch(() => null)) as { code?: string } | object[] | null;
  return { status: res.status, json, code: Array.isArray(json) ? undefined : json?.code };
}
/** 42501 = permissão negada pelo Postgres. Outro erro não prova a proteção. */
const denied = (r: { code: string | undefined }) => r.code === "42501";

const password = () => randomBytes(18).toString("base64url");
const people: { email: string; password: string; session: AuthSession }[] = [];
async function newPerson(name: string) {
  const email = `teste-${name}-${randomBytes(5).toString("hex")}@praticy.test`;
  const secret = password();
  await auth.signup({ email, password: secret, displayName: name, termsVersion: "teste" });
  const code = mails.findLast((m) => m.to === email)?.code;
  const session = code ? await auth.confirmEmail({ email, code }) : null;
  if (!session) throw new Error("O Supabase não criou a pessoa fictícia.");
  const person = { email, password: secret, session };
  people.push(person);
  return person;
}

const probe = await raw("/rest/v1/feature_flag?select=key", "server");
if (probe.status !== 200) {
  console.log(`As tabelas ainda não existem neste projeto (${probe.code}).`);
  process.exit(2);
}

try {
  const a = await newPerson("a");
  const b = await newPerson("b");
  const [idA, idB] = [a.session.user.id, b.session.user.id];
  const tokenA = a.session.tokens.accessToken;
  const usage = {
    feature: "teste",
    model: "m",
    promptVersion: "v",
    outcome: "ok",
    inputTokens: 1,
    outputTokens: 1,
    latencyMs: 1,
  };
  // Pelas mesmas funções do app: cada pessoa ganha uma resposta, um evento e uma partida.
  const seed = async (id: string) => {
    await store.recordAiUsage(id, usage);
    const event: NewEvent = {
      id: crypto.randomUUID(),
      schemaVersion: 1,
      type: "answer.submitted",
      source: { app: "academy", feature: "teste", refId: "ex.teste", contentVersion: "1" },
      occurredAt: new Date().toISOString(),
      idempotencyKey: "teste-0001",
      targets: [],
      evidence: { strength: "contact", helpUsed: [], classifier: "rule", confidence: 1 },
      contextKey: "teste",
    };
    const result = { verdict: "correct" as const, notes: [] };
    const attempt = { exerciseId: "ex.teste", contentVersion: "1", response: {}, result };
    await store.recordAttempt(id, "teste-0001", attempt, [event]);
    const story = { campaignId: "teste", version: "0.0.1", state: {}, restart: false };
    const play = await store.openPlaythrough(id, story);
    const step = { id: play, revision: 0, key: "teste-0002", payload: {}, state: {} };
    return store.commitAction(id, { ...step, finished: false, events: [event] });
  };
  const revisions = await Promise.all([seed(idA), seed(idB)]);
  check("a partida avança pelo servidor", revisions.join() === "1,1", revisions.join());

  console.log("\nIsolamento entre duas pessoas");
  await Promise.all(
    tables.map(async (table) => {
      const path = `/rest/v1/${table}`;
      const own = await raw(`${path}?select=*`, tokenA);
      const key = readable[table];
      if (key) {
        const owners = Array.isArray(own.json)
          ? own.json.map((row) => (row as Record<string, unknown>)[key])
          : [];
        check(
          `${table}: A lê só o que é de A`,
          owners.length > 0 && owners.every((o) => o === idA),
          `${own.status} ${own.code ?? ""}`,
        );
      } else check(`${table}: A não lê`, denied(own), `${own.status} ${own.code ?? ""}`);

      const anon = await raw(`${path}?select=*`, "anon");
      check(`${table}: anônimo não lê`, denied(anon), `${anon.status} ${anon.code ?? ""}`);
      const filter = key
        ? `?${key}=eq.${idB}`
        : table === "narrative_action"
          ? `?playthrough_id=eq.${idB}`
          : [
                "deletion_ledger",
                "playthrough",
                "problem_report",
                "placement",
                "onboarding",
              ].includes(table)
            ? `?user_id=eq.${idB}`
            : table === "audit_log"
              ? "?id=eq.-1"
              : "?key=eq.inexistente";
      for (const who of [tokenA, "anon", "server"]) {
        const label = who === tokenA ? "A" : who === "anon" ? "anônimo" : "servidor";
        const insert = await raw(path, who, "POST", {});
        const remove = await raw(path + filter, who, "DELETE");
        check(
          `${table}: ${label} não escreve direto`,
          denied(insert) && denied(remove),
          `${insert.code} ${remove.code}`,
        );
      }
    }),
  );

  console.log("\nFunções do servidor");
  await Promise.all(
    functions.map(async ([, name, params = ""]) => {
      const args = Object.fromEntries(
        params
          .split(",")
          .map((p) => p.trim().split(/\s+/)[0])
          .filter(Boolean)
          .map((p) => [p, null]),
      );
      for (const who of [tokenA, "anon"]) {
        const r = await raw(`/rest/v1/rpc/${name}`, who, "POST", args);
        check(
          `${name}: ${who === "anon" ? "anônimo" : "A"} não executa`,
          denied(r),
          `${r.status} ${r.code}`,
        );
      }
    }),
  );

  console.log("\nRegras");
  await store.updatePreferences(idA, { dailyMinutes: 45 });
  const own = await Promise.all(
    [a, b].map((p) =>
      store.readOwnAccount({
        userId: p.session.user.id,
        accessToken: p.session.tokens.accessToken,
      }),
    ),
  );
  check(
    "mudar a preferência de A não toca em B",
    own[0]?.preferences.dailyMinutes === 45 && own[1]?.preferences.dailyMinutes === 30,
  );
  check(
    "conta comum não muda configuração",
    await refused(store.setFlag(idA, "ai_enabled", false)),
  );
  check(
    "a exportação traz só a própria pessoa",
    !JSON.stringify(await store.exportAccount(idA)).includes(idB),
  );
  const key = `teste-${randomBytes(8).toString("hex")}`;
  const takes = [
    await store.takeRateLimit(key, 2, 60),
    await store.takeRateLimit(key, 2, 60),
    await store.takeRateLimit(key, 2, 60),
  ];
  check("o limite de tentativas barra a terceira", takes.join() === "true,true,false");
  const direct = `teste-direto-${randomBytes(5).toString("hex")}@praticy.test`;
  // 500 é a trava do nosso banco; 4xx seria o Supabase recusando por outro motivo.
  const bypass = await raw("/auth/v1/signup", "anon", "POST", {
    email: direct,
    password: password(),
  });
  check(
    "cadastro direto no Supabase sem declarar maioridade é recusado",
    bypass.status === 500,
    String(bypass.status),
  );

  console.log("\nLogin");
  const again = await auth.login({ email: a.email, password: a.password });
  check("entra com a senha certa", again?.user.id === idA);
  check(
    "recusa a senha errada",
    (await auth.login({ email: a.email, password: "errada" })) === null,
  );
  const renewed = again && (await auth.refresh(again.tokens.refreshToken));
  check("renova a sessão", renewed?.user.id === idA);
  const mailsBefore = mails.length;
  await auth.signup({
    email: a.email,
    password: password(),
    displayName: "x",
    termsVersion: "teste",
  });
  check("cadastro repetido não gera link nem troca a senha", mails.length === mailsBefore);
  await auth.requestRecovery({ email: a.email });
  const recovery = { token: mails.at(-1)?.token ?? "" };
  const recoveryCode = { email: a.email, code: mails.at(-1)?.code ?? "" };
  const next = password();
  const reset = await auth.resetPassword(recovery, next);
  check("troca a senha pelo link", reset?.user.id === idA);
  check(
    "usar o link gasta o código do mesmo e-mail",
    (await auth.resetPassword(recoveryCode, password())) === null,
  );
  check(
    "o link de troca só vale uma vez",
    (await auth.resetPassword(recovery, password())) === null,
  );
  check("a troca de senha derruba as outras sessões", (await auth.getUser(tokenA)) === null);
  check(
    "a senha antiga deixa de valer",
    (await auth.login({ email: a.email, password: a.password })) === null,
  );
  const tokenB = b.session.tokens.accessToken;
  await auth.logout(tokenB, "global");
  check("sair de todos os aparelhos vale na hora", (await auth.getUser(tokenB)) === null);
} finally {
  console.log("\nLimpeza");
  for (const { session } of people) {
    await store.beginAccountDeletion(session.user.id);
    await auth.deleteUser(session.user.id);
  }
  const left = (await raw("/auth/v1/admin/users?per_page=1000", "server")).json as {
    users?: { email?: string }[];
  };
  const mine = left.users?.filter((u) => /^teste-.*@praticy\.test$/.test(u.email ?? ""));
  check("as pessoas fictícias foram apagadas", mine?.length === 0, `sobraram ${mine?.length}`);
}
console.log(failures ? `\n${failures} verificação(ões) falharam.` : "\nTudo certo no Supabase.");
process.exit(failures ? 1 : 0);
