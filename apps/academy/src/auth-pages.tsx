import type { PublicConfig } from "@praticy/contracts";
import { TERMS_VERSION } from "@praticy/contracts/terms";
import {
  api,
  Bubble,
  Button,
  Character,
  Choice,
  GlossedSentence,
  type Mood,
  Notice,
  TextField,
  useSubmit,
} from "@praticy/ui";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import backdrop from "./art/backdrop.webp";
import landscape from "./art/landscape.webp";

const HOME = "/academy/";

/** Só volta para uma das nossas aplicações, nunca para um endereço recebido. */
function returnPath(): string {
  const wanted = new URLSearchParams(location.search).get("volta");
  return ["/academy/", "/stories/", "/admin/"].find((path) => path === wanted) ?? HOME;
}
/** Pula enquanto envia, balança a cabeça se der erro. */
const moodOf = (busy: boolean, error: string | null): Mood =>
  busy ? "happy" : error ? "sad" : "idle";
/** O token vem depois do `#`, que o navegador não envia ao servidor. */
const fromLink = (key: "token" | "nome") =>
  new URLSearchParams(location.hash.slice(1)).get(key) ?? "";
const linkToken = () => fromLink("token");

const cover = (url: string) => ({ backgroundImage: `url(${url})`, filter: "var(--art)" });

type Line = ComponentProps<typeof GlossedSentence>;

const LOGIN_LINE: Line = {
  before: "I've ",
  expression: "been meaning to",
  after: " come back to this.",
  gloss: "estar querendo fazer algo há um tempo",
  note: "Você tem a intenção, mas foi adiando. Combina com voltar a estudar inglês.",
};
/** A fala do mascote acompanha a tela. Sem fala própria, vale a da entrada. */
const LINES: Record<string, Line> = {
  "/criar-conta": {
    before: "",
    expression: "Once upon a time",
    after: ", you decided to learn English.",
    gloss: "era uma vez",
    note: "É como começam os contos em inglês. A sua história começa aqui.",
  },
  "/confirmar": {
    before: "You're ",
    expression: "almost there",
    after: ". One more click!",
    gloss: "quase lá",
    note: "Serve para um lugar e também para um objetivo que está perto.",
  },
  "/recuperar": {
    before: "Let me guess: it ",
    expression: "slipped your mind",
    after: ". Again.",
    gloss: "você esqueceu sem querer",
    note: "Ao pé da letra, escorregou da sua mente. Acontece até com quem não tem senha.",
  },
  "/nova-senha": {
    before: "Let's hope this one ",
    expression: "sticks",
    after: ".",
    gloss: "fica na memória",
    note: "Ao pé da letra, gruda. Vale para senhas e para palavras novas.",
  },
};

function AuthLayout({
  title,
  lead,
  pose = "bubble",
  mood = "idle",
  children,
}: {
  title: string;
  lead?: string;
  pose?: "bubble" | "pencil";
  mood?: Mood;
  children: ReactNode;
}) {
  const [path] = useLocation();
  const line = LINES[path] ?? LOGIN_LINE;
  return (
    <div className="relative isolate grid min-h-dvh place-items-center p-3 sm:p-6 lg:p-10">
      <div
        aria-hidden="true"
        style={cover(backdrop)}
        className="fixed inset-0 -z-10 bg-cover bg-center"
      />
      <div className="grid w-full max-w-md gap-2 rounded-[36px] bg-surface p-3 lg:min-h-[min(46rem,calc(100dvh-5rem))] lg:max-w-5xl lg:grid-cols-[1fr_1.05fr]">
        <aside className="relative isolate flex flex-row-reverse items-end justify-end gap-3 overflow-hidden rounded-panel p-3 sm:gap-4 sm:p-4 lg:flex-col lg:items-stretch lg:justify-between lg:p-6">
          <div
            aria-hidden="true"
            style={cover(landscape)}
            className="absolute inset-0 -z-10 bg-cover bg-bottom"
          />
          <Bubble className="min-w-0 flex-1 lg:flex-none">
            <GlossedSentence {...line} />
          </Bubble>
          <Character
            pose={pose}
            mood={mood}
            className="w-20 shrink-0 sm:w-24 lg:mx-auto lg:w-full lg:max-w-80"
          />
        </aside>
        <main className="grid content-center px-3 py-6 sm:px-6 lg:px-12 lg:py-10">
          <div className="grid gap-5">
            <div>
              <h1 className="text-4xl wrap-anywhere lg:text-5xl">{title}</h1>
              {lead && <p className="mt-2 text-lg text-secondary">{lead}</p>}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function MailSent({ children }: { children: ReactNode }) {
  return (
    <>
      <Notice>{children}</Notice>
      {import.meta.env.DEV && (
        <p className="text-secondary">
          Ambiente local: nenhum e-mail é enviado. O link aparece no terminal onde você rodou{" "}
          <code>pnpm dev</code>.
        </p>
      )}
    </>
  );
}

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/auth/login", { email, password });
    location.assign(returnPath());
  });
  return (
    <AuthLayout title="Entrar" lead="Continue de onde você parou." mood={moodOf(busy, error)}>
      <form onSubmit={submit} className="grid gap-4">
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Senha"
          type="password"
          autoComplete="current-password"
          aside={<Link href="/recuperar">Esqueci a senha</Link>}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" busy={busy}>
          Entrar
        </Button>
      </form>
      <p>
        Primeira vez aqui? <Link href="/criar-conta">Criar conta</Link>
      </p>
    </AuthLayout>
  );
}

export function Signup() {
  const [form, setForm] = useState({ displayName: "", email: "", password: "" });
  const [adult, setAdult] = useState(false);
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    // Se a consulta falhar, o formulário continua: o servidor decide no envio.
    api<PublicConfig>("GET", "/config").then(
      (c) => setOpen(c.signupOpen),
      () => {},
    );
  }, []);
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/auth/signup", {
      ...form,
      adultDeclared: adult,
      termsVersion: TERMS_VERSION,
    });
    setSent(true);
  });
  const field = (name: keyof typeof form) => ({
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }),
  });

  if (sent) {
    return (
      <AuthLayout title="Confirme seu e-mail" mood="happy" pose="pencil">
        <MailSent>
          Enviamos um link para {form.email}. Abra-o para ativar a conta. Se você já tinha uma,{" "}
          <Link href="/entrar">entre</Link> ou <Link href="/recuperar">recupere a senha</Link>.
        </MailSent>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout
      title="Criar conta"
      lead="Uma conta só para as aulas e as histórias."
      mood={moodOf(busy, error)}
      pose="pencil"
    >
      {open ? (
        <form onSubmit={submit} className="grid gap-4">
          <TextField
            label="Como quer ser chamado"
            autoComplete="nickname"
            required
            maxLength={60}
            {...field("displayName")}
          />
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            required
            {...field("email")}
          />
          <TextField
            label="Senha"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            hint="No mínimo 10 caracteres. Uma frase funciona bem."
            {...field("password")}
          />
          <Choice
            label="Tenho 18 anos ou mais."
            required
            checked={adult}
            onChange={(e) => setAdult(e.target.checked)}
          />
          {error && <Notice tone="error">{error}</Notice>}
          <Button type="submit" busy={busy}>
            Criar conta
          </Button>
        </form>
      ) : (
        <Notice>O cadastro está fechado no momento.</Notice>
      )}
      <p>
        Já tem conta? <Link href="/entrar">Entrar</Link>
      </p>
    </AuthLayout>
  );
}

/** Pede um clique: leitores de e-mail abrem links sozinhos e gastariam o token. */
export function ConfirmEmail() {
  const [token] = useState(linkToken);
  const [name] = useState(() => fromLink("nome").trim().slice(0, 60));
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/auth/confirm", { token });
    location.replace(HOME);
  });
  const failed = Boolean(error) || !token;
  const welcome = {
    title: name ? `Boas-vindas, ${name}!` : "Boas-vindas!",
    lead: "Falta pouco para começar a estudar. É só ativar sua conta.",
  };
  return (
    <AuthLayout
      pose="pencil"
      mood={moodOf(busy, error)}
      {...(failed ? { title: "Ativar a conta" } : welcome)}
    >
      {failed ? (
        <>
          <Notice tone="error">
            {error ?? "Este link está incompleto. Abra-o de novo pelo e-mail."}
          </Notice>
          <p>
            <Link href="/entrar">Entrar</Link>
          </p>
        </>
      ) : (
        <Button onClick={submit} busy={busy}>
          Ativar e entrar
        </Button>
      )}
    </AuthLayout>
  );
}

export function Recover() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/auth/recover", { email });
    setSent(true);
  });
  return (
    <AuthLayout title="Recuperar a senha" mood={moodOf(busy, error)}>
      {sent ? (
        <MailSent>
          Se houver uma conta com {email}, o link para trocar a senha chega em instantes.
        </MailSent>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && <Notice tone="error">{error}</Notice>}
          <Button type="submit" busy={busy}>
            Enviar link
          </Button>
        </form>
      )}
      <p>
        <Link href="/entrar">Voltar para a entrada</Link>
      </p>
    </AuthLayout>
  );
}

export function NewPassword() {
  const [token] = useState(linkToken);
  const [password, setPassword] = useState("");
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/auth/reset", { token, password });
    location.replace(HOME);
  });
  return (
    <AuthLayout title="Criar nova senha" mood={moodOf(busy, error)}>
      <form onSubmit={submit} className="grid gap-4">
        <TextField
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          hint="No mínimo 10 caracteres. Os outros aparelhos serão desconectados."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" busy={busy}>
          Salvar e entrar
        </Button>
      </form>
      {error && (
        <p>
          <Link href="/recuperar">Pedir outro link</Link>
        </p>
      )}
    </AuthLayout>
  );
}
