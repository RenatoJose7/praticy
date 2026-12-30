import { type ComponentProps, type ReactNode, useId, useState } from "react";

type ButtonProps = ComponentProps<"button"> & {
  tone?: "primary" | "plain" | "danger";
  busy?: boolean;
};
const TONES = {
  primary: "bg-primary text-on-primary border-primary [--edge:var(--primary-edge)]",
  plain: "bg-surface text-primary border-line [--edge:var(--line)] hover:bg-tint",
  danger:
    "bg-surface text-error border-line [--edge:var(--line)] hover:border-error hover:[--edge:var(--error)]",
};

/** A borda de baixo dá volume; ao apertar, o botão desce sobre ela. */
export function Button({ tone = "primary", busy = false, className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-disabled={busy || props["aria-disabled"]}
      className={`mb-1 min-h-12 cursor-pointer rounded-control border-2 px-5 py-2 font-extrabold shadow-[0_4px_0_var(--edge)] active:translate-y-1 active:shadow-none motion-safe:transition motion-safe:duration-100 aria-disabled:cursor-progress aria-disabled:opacity-70 disabled:cursor-default disabled:opacity-50 ${TONES[tone]} ${className}`}
    />
  );
}

const FIELD =
  "min-h-12 w-full rounded-control border-2 border-border bg-surface px-4 py-2 text-base text-text focus:border-primary";

type FieldProps = { label: string; hint?: string };

/** `aside` fica na linha do rótulo. Campo de senha ganha o botão de mostrar. */
export function TextField({
  label,
  hint,
  aside,
  type,
  ...props
}: FieldProps & { aside?: ReactNode } & ComponentProps<"input">) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const secret = type === "password";
  return (
    <div className="grid gap-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <label htmlFor={id} className="font-bold">
          {label}
        </label>
        {aside}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-secondary">
          {hint}
        </p>
      )}
      <div className="relative">
        <input
          id={id}
          type={secret && visible ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${FIELD} ${secret ? "pr-13" : ""}`}
          {...props}
        />
        {secret && (
          <button
            type="button"
            aria-label="Mostrar o que digitei"
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-control text-secondary hover:text-primary aria-pressed:text-primary"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-6 fill-none stroke-current stroke-2"
            >
              <path
                d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="3" />
              {!visible && <path d="M4 20 20 4" strokeLinecap="round" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export function TextArea({ label, hint, ...props }: FieldProps & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-secondary">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        rows={5}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={FIELD}
        {...props}
      />
    </div>
  );
}

export function SelectField({
  label,
  options,
  ...props
}: FieldProps & ComponentProps<"select"> & { options: [value: string, text: string][] }) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <select id={id} className={FIELD} {...props}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Choice({ label, ...props }: { label: ReactNode } & ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" className="size-6 shrink-0 accent-primary" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-panel border-2 border-line bg-surface p-5 sm:p-7 ${className}`}>
      {children}
    </section>
  );
}

const NOTICE = {
  info: "border-primary",
  success: "border-success text-success",
  warning: "border-warning text-warning",
  error: "border-error text-error",
};

export function Notice({
  tone = "info",
  children,
}: {
  tone?: keyof typeof NOTICE;
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-control border-2 bg-surface px-4 py-3 ${NOTICE[tone]}`}
    >
      {children}
    </div>
  );
}
