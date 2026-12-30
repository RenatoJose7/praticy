const PATTERNS: [RegExp, string][] = [
  [/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu, "[email]"],
  [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[document]"],
  [/(?:\+\d{1,3}[\s-]?)?\(?\b\d{2,3}\)?[\s-]?9?\d{4}[\s-]?\d{4}\b/g, "[phone]"],
];

/** Mitigação, não garantia: nome, endereço e fatos contados em frase passam. */
export function redactPersonalData<T>(value: T): T {
  if (typeof value === "string") {
    return PATTERNS.reduce(
      (text, [pattern, mark]) => text.replace(pattern, mark),
      value as string,
    ) as T;
  }
  if (Array.isArray(value)) return value.map(redactPersonalData) as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, redactPersonalData(v)]),
    ) as T;
  }
  return value;
}
