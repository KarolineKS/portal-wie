import "server-only";

/**
 * Proteção contra CSRF para Route Handlers que alteram dados (as Server Actions já fazem isso sozinhas).
 * Exige que o Origin seja o mesmo host que recebeu a requisição.
 */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin)) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return new URL(origin).host === host;
}
