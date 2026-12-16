import { randomInt } from "node:crypto";

// Sem letras e números que se confundem (0/O, 1/l/I).
const PASSWORD_ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * Senha provisória para uma conta criada por outra pessoa (painel ou `pnpm db:seed`).
 * Fica fora de "server-only" porque o script de seed roda fora do Next.
 */
export function temporaryPassword(length = 12) {
  return Array.from({ length }, () => PASSWORD_ALPHABET[randomInt(PASSWORD_ALPHABET.length)]).join(
    "",
  );
}
