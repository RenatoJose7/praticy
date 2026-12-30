import type { ApiErrorBody, ErrorCode } from "@praticy/contracts";

export class ApiFailure extends Error {
  readonly code: ErrorCode | "OFFLINE";
  constructor(code: ErrorCode | "OFFLINE", message: string) {
    super(message);
    this.code = code;
  }
}

/** Chama a API com o cookie da sessão. Devolve `undefined` quando não há corpo. */
export async function api<T = undefined>(
  method: string,
  path: string,
  body?: unknown,
  idempotencyKey?: string,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      ...(body === undefined
        ? {}
        : {
            headers: {
              "content-type": "application/json",
              ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
            },
            body: JSON.stringify(body),
          }),
    });
  } catch {
    throw new ApiFailure(
      "OFFLINE",
      "Sem conexão com o servidor. Verifique a internet e tente de novo.",
    );
  }
  const text = await res.text();
  if (res.ok) return (text ? JSON.parse(text) : undefined) as T;
  try {
    const { error } = JSON.parse(text) as ApiErrorBody;
    throw new ApiFailure(error.code, error.message);
  } catch (cause) {
    if (cause instanceof ApiFailure) throw cause;
    throw new ApiFailure(
      "INTERNAL",
      "O servidor não respondeu direito. Tente de novo em instantes.",
    );
  }
}
