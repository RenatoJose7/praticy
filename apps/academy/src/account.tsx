import type { Me, Preferences } from "@praticy/contracts";
import {
  api,
  Button,
  Card,
  Character,
  Choice,
  Notice,
  OUTFITS,
  readOutfit,
  readTheme,
  SelectField,
  TextField,
  type Theme,
  useSession,
  useSubmit,
  writeOutfit,
  writeTheme,
} from "@praticy/ui";
import { type ReactNode, useState } from "react";
import { Link } from "wouter";

const AI_TEXT: Record<Me["ai"], string> = {
  on: "A IA corrige o que você escreve nas aulas e nas histórias. O texto vai para a OpenAI, sem seu nome nem e-mail.",
  not_available:
    "Esta conta usa tudo sem IA. As respostas abertas têm lista de conferência no lugar.",
  disabled: "A IA está desligada pela administração.",
  quota_exhausted: "O limite de IA de hoje acabou.",
  provider_down: "O serviço de IA está fora do ar.",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="grid gap-4">
      <h2 className="text-xl">{title}</h2>
      {children}
    </Card>
  );
}

export function Account({ me }: { me: Me }) {
  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <div>
        <h1 className="text-3xl">Conta</h1>
        <p className="text-secondary">
          {me.displayName}, {me.email}
        </p>
      </div>
      <Section title="Seu nível">
        <p>O teste ajuda a escolher por onde começar. Dá para refazer quando quiser.</p>
        <p>
          <Link href="/nivel" className="inline-flex min-h-11 items-center">
            Ver meu nível
          </Link>
        </p>
      </Section>
      <Section title="Tutorial">
        <p>
          <Link href="/tutorial" className="inline-flex min-h-11 items-center">
            Ver o tutorial de novo
          </Link>
        </p>
      </Section>
      <Wardrobe />
      <PreferencesForm saved={me.preferences} />
      <Section title="IA">
        <p>{AI_TEXT[me.ai]}</p>
      </Section>
      <Sessions />
      <PersonalData />
    </div>
  );
}

/** Vale na hora, sem botão de salvar, e só neste aparelho. */
function Wardrobe() {
  const [outfit, setOutfit] = useState(readOutfit);
  return (
    <Section title="Guarda-roupa">
      <fieldset>
        <legend className="mb-4 text-secondary">
          Escolha a roupa do mascote. Ela vale só neste aparelho.
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {OUTFITS.map(([name, label]) => (
            <label
              key={name}
              className="grid cursor-pointer justify-items-center gap-1 rounded-control border-2 border-line p-2 text-center font-bold has-checked:border-primary has-checked:bg-tint has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="outfit"
                className="sr-only"
                checked={outfit === name}
                onChange={() => {
                  setOutfit(name);
                  writeOutfit(name);
                }}
              />
              <Character
                pose="mug"
                outfit={name}
                mood={outfit === name ? "happy" : "idle"}
                className="w-full max-w-28"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </Section>
  );
}

function PreferencesForm({ saved }: { saved: Preferences }) {
  const { reload } = useSession();
  const [form, setForm] = useState(saved);
  const [theme, setTheme] = useState(readTheme);
  const [done, setDone] = useState(false);
  const { busy, error, submit } = useSubmit(async () => {
    setDone(false);
    await api("PATCH", "/me/preferences", form);
    await reload();
    setDone(true);
  });
  const set = (patch: Partial<Preferences>) => {
    setDone(false);
    setForm({ ...form, ...patch });
  };
  return (
    <Section title="Preferências">
      <form onSubmit={submit} className="grid gap-4">
        <TextField
          label="Minutos por dia"
          type="number"
          min={5}
          max={180}
          required
          value={form.dailyMinutes}
          onChange={(e) => set({ dailyMinutes: e.target.valueAsNumber })}
        />
        <SelectField
          label="Correções durante a história"
          value={form.correctionMode}
          onChange={(e) => set({ correctionMode: e.target.value as Preferences["correctionMode"] })}
          options={[
            ["immersive", "Só no fim da cena"],
            ["balanced", "Aviso discreto na hora"],
            ["intensive", "Correção completa na hora"],
          ]}
        />
        <SelectField
          label="Explicações"
          value={form.supportLanguage}
          onChange={(e) =>
            set({ supportLanguage: e.target.value as Preferences["supportLanguage"] })
          }
          options={[
            ["pt", "Em português"],
            ["en", "Em inglês"],
          ]}
        />
        <SelectField
          label="Aparência (só neste aparelho)"
          value={theme}
          onChange={(e) => {
            const next = e.target.value as Theme;
            setTheme(next);
            writeTheme(next);
          }}
          options={[
            ["light", "Clara"],
            ["dark", "Escura"],
            ["system", "Igual ao sistema"],
          ]}
        />
        <Choice
          label="Tocar áudio"
          checked={form.audioEnabled}
          onChange={(e) => set({ audioEnabled: e.target.checked })}
        />
        {error && <Notice tone="error">{error}</Notice>}
        {done && <Notice tone="success">Preferências salvas.</Notice>}
        <Button type="submit" busy={busy} className="justify-self-start">
          Salvar preferências
        </Button>
      </form>
    </Section>
  );
}

function Sessions() {
  const leave = (path: string) => async () => {
    await api("POST", path);
    location.assign("/academy/entrar");
  };
  const here = useSubmit(leave("/auth/logout"));
  const everywhere = useSubmit(leave("/auth/logout-all"));
  const error = here.error ?? everywhere.error;
  return (
    <Section title="Aparelhos">
      <p>Sair daqui encerra a Academy e o Stories neste aparelho.</p>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button tone="plain" onClick={here.submit} busy={here.busy}>
          Sair
        </Button>
        <Button tone="plain" onClick={everywhere.submit} busy={everywhere.busy}>
          Sair de todos os aparelhos
        </Button>
      </div>
    </Section>
  );
}

function PersonalData() {
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const exporting = useSubmit(async () => {
    const data = await api<object>("POST", "/me/export", { password });
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = Object.assign(document.createElement("a"), {
      href: url,
      download: "meus-dados.json",
    });
    link.click();
    URL.revokeObjectURL(url);
  });
  const removing = useSubmit(async () => {
    await api("DELETE", "/me", { password });
    location.assign("/academy/entrar");
  });
  const error = exporting.error ?? removing.error;
  return (
    <Section title="Seus dados">
      <TextField
        label="Confirme sua senha"
        hint="Necessária para baixar os dados ou excluir a conta."
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button tone="plain" onClick={exporting.submit} busy={exporting.busy}>
          Baixar meus dados
        </Button>
        {!deleting && (
          <Button tone="danger" onClick={() => setDeleting(true)}>
            Excluir conta
          </Button>
        )}
      </div>
      {deleting && (
        <div className="grid gap-3">
          <Notice tone="warning">
            Isto apaga seu progresso, vocabulário e histórias, e não pode ser desfeito. Cópias de
            segurança vencem em até 90 dias.
          </Notice>
          <div className="flex flex-wrap gap-3">
            <Button tone="danger" onClick={removing.submit} busy={removing.busy}>
              Excluir para sempre
            </Button>
            <Button tone="plain" onClick={() => setDeleting(false)}>
              Manter a conta
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
}
