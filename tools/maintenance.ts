// Manutenção diária: prazos de retenção e exclusões que ficaram pela metade.
// Agendada em .github/workflows/maintenance.yml, porque o Pages só atende HTTP.
import { createSupabaseAuth } from "../apps/api/src/auth/supabase.ts";
import { runDailyMaintenance } from "../apps/api/src/maintenance.ts";
import { createPostgrestStore } from "../packages/database/src/index.ts";
import { readSupabaseConfig } from "./lib/supabase.ts";

const config = readSupabaseConfig();
await runDailyMaintenance({
  store: createPostgrestStore(config),
  auth: createSupabaseAuth(config, {}),
});
console.log("Manutenção concluída.");
