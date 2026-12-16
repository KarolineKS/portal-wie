import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { dateFormat, normalizeTimeZone } from "./dates";

/** Cookie com o fuso IANA do navegador. Quem grava é `<TimeZoneSync />`. */
export const TIMEZONE_COOKIE = "wie_tz";

/**
 * Fuso da pessoa nesta requisição. Sem cookie (primeira visita), usa o da organização;
 * o navegador grava o fuso certo e a página é atualizada em seguida.
 */
export const getTimeZone = cache(async () => {
  const store = await cookies();
  return normalizeTimeZone(store.get(TIMEZONE_COOKIE)?.value);
});

/** Formatadores de data no fuso da pessoa. */
export async function getDateFormat() {
  return dateFormat(await getTimeZone());
}
