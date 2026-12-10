/** Regras dos certificados, sem banco. */

export type CertificateStatus =
  | { kind: "locked" } // ainda não liberado
  | { kind: "issued"; issuedId: string }
  | { kind: "eligible" }
  | { kind: "missing"; remaining: number };

export function certificateStatus(input: {
  released: boolean;
  attended: number;
  minAttendances: number;
  issuedId: string | null;
}): CertificateStatus {
  if (input.issuedId) return { kind: "issued", issuedId: input.issuedId };
  if (!input.released) return { kind: "locked" };
  if (input.attended >= input.minAttendances) return { kind: "eligible" };
  return { kind: "missing", remaining: input.minAttendances - input.attended };
}

// Sem 0/O e 1/I/L, para ler e digitar sem erro.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Código de verificação no formato WIE-XXXX-XXXX. */
export function generateCode(random: (max: number) => number) {
  const part = () => Array.from({ length: 4 }, () => ALPHABET[random(ALPHABET.length)]).join("");
  return `WIE-${part()}-${part()}`;
}

export const CODE_PATTERN = /^WIE-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

export function normalizeCertificateCode(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}
