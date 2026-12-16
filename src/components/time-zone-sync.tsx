"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const COOKIE = "wie_tz";

/**
 * Grava o fuso do navegador num cookie para o servidor mostrar e interpretar
 * horários no fuso de cada pessoa. Se o fuso mudou, atualiza a página uma vez.
 */
export function TimeZoneSync() {
  const router = useRouter();
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return;
    const current = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${COOKIE}=`))
      ?.slice(COOKIE.length + 1);
    if (current && decodeURIComponent(current) === zone) return;
    document.cookie = `${COOKIE}=${encodeURIComponent(zone)}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, [router]);
  return null;
}
