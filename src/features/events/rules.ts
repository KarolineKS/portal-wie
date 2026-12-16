/** Regras de negócio puras dos eventos (sem banco), fáceis de testar. */

export const CHECKIN_OPENS_BEFORE_MS = 30 * 60 * 1000; // 30 min antes do início
export const CHECKIN_CLOSES_AFTER_MS = 24 * 60 * 60 * 1000; // 24 h depois do fim

type Timing = { startsAt: Date; endsAt: Date };

export type EventPhase = "upcoming" | "live" | "past";

export function eventPhase(event: Timing, now = new Date()): EventPhase {
  if (now < event.startsAt) return "upcoming";
  if (now <= event.endsAt) return "live";
  return "past";
}

export function isCheckinOpen(event: Timing, now = new Date()) {
  const t = now.getTime();
  return (
    t >= event.startsAt.getTime() - CHECKIN_OPENS_BEFORE_MS &&
    t <= event.endsAt.getTime() + CHECKIN_CLOSES_AFTER_MS
  );
}

export function normalizeCode(code: string) {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O e 1/I

export function generateCheckinCode(random: (max: number) => number, length = 6) {
  return Array.from({ length }, () => CODE_ALPHABET[random(CODE_ALPHABET.length)]).join("");
}

/** Link "Adicionar ao Google Agenda" para o evento. */
export function googleCalendarUrl(event: {
  title: string;
  startsAt: Date;
  endsAt: Date;
  location?: string | null;
  description?: string | null;
}) {
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${fmt(event.startsAt)}/${fmt(event.endsAt)}`,
  });
  if (event.location) params.set("location", event.location);
  if (event.description) params.set("details", event.description.slice(0, 1000));
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Abertura e fechamento do check-in de um evento. */
export function checkinWindow(event: Timing) {
  return {
    opensAt: new Date(event.startsAt.getTime() - CHECKIN_OPENS_BEFORE_MS),
    closesAt: new Date(event.endsAt.getTime() + CHECKIN_CLOSES_AFTER_MS),
  };
}
