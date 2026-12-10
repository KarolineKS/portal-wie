/** Aceita só caminhos internos, para evitar open redirect após o login. */
export function safeNextPath(value: unknown, fallback = "/painel") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
