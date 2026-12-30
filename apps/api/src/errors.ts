import type { ApiErrorBody, ErrorCode } from "@praticy/contracts";

const ERRORS = {
  VALIDATION_FAILED: [400, "Confira os dados enviados.", false],
  UNAUTHENTICATED: [401, "Entre na sua conta para continuar.", false],
  FORBIDDEN: [403, "Sua conta não tem acesso a isto.", false],
  SIGNUP_CLOSED: [403, "O cadastro está fechado no momento.", false],
  NOT_FOUND: [404, "Não encontrado.", false],
  REVISION_CONFLICT: [409, "Isto mudou em outro aparelho.", false],
  CONTENT_WITHDRAWN: [410, "Este conteúdo foi retirado.", false],
  RATE_LIMITED: [429, "Muitas tentativas. Espere alguns minutos.", true],
  QUOTA_EXCEEDED: [429, "O limite de uso foi atingido.", true],
  AI_UNAVAILABLE: [503, "A IA não está disponível agora.", true],
  INTERNAL: [500, "Algo falhou no servidor. Tente de novo.", true],
} as const satisfies Record<ErrorCode, readonly [number, string, boolean]>;

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly details: unknown;
  constructor(code: ErrorCode, message?: string, details?: unknown) {
    super(message ?? ERRORS[code][1]);
    this.code = code;
    this.details = details;
  }
  toResponse(): Response {
    const [status, , retryable] = ERRORS[this.code];
    const body: ApiErrorBody = {
      error: {
        code: this.code,
        message: this.message,
        retryable,
        ...(this.details === undefined ? {} : { details: this.details }),
      },
    };
    return Response.json(body, { status });
  }
}
