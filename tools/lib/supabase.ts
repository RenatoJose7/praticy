import type { SupabaseConfig } from "../../packages/database/src/index.ts";

/** Lê o `.env` sem nunca mostrar os valores. */
export function readSupabaseConfig(): SupabaseConfig {
  const read = (name: string) => {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(`Falta ${name} no arquivo .env.`);
    return value;
  };
  return {
    url: new URL(read("SUPABASE_URL")).origin,
    publishableKey: read("SUPABASE_PUBLISHABLE_KEY"),
    secretKey: read("SUPABASE_SECRET_KEY"),
  };
}
