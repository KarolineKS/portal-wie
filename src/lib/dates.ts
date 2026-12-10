/**
 * Utilitários de data. Tudo que o usuário vê e digita está no fuso do grupo;
 * no banco, as datas ficam em UTC.
 */
export const APP_TIMEZONE = "America/Sao_Paulo";
export const APP_LOCALE = "pt-BR";

type Parts = { year: number; month: number; day: number; hour: number; minute: number };

function partsInZone(date: Date, timeZone = APP_TIMEZONE): Parts {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const map = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
  };
}

/** Diferença (ms) entre o horário local do fuso e UTC no instante informado. */
function zoneOffsetMs(date: Date, timeZone: string) {
  const p = partsInZone(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  const truncated = Math.floor(date.getTime() / 60_000) * 60_000;
  return asUtc - truncated;
}

/** Converte o valor de um `<input type="datetime-local">` (horário do fuso) para Date UTC. */
export function parseLocalDateTime(value: string, timeZone = APP_TIMEZONE): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const offset = zoneOffsetMs(new Date(guess), timeZone);
  const result = new Date(guess - offset);
  // Corrige quando a data cai em transição de horário de verão.
  const offset2 = zoneOffsetMs(result, timeZone);
  return offset2 === offset ? result : new Date(guess - offset2);
}

/** Formata uma Date para o valor aceito por `<input type="datetime-local">`. */
export function toLocalInputValue(date: Date, timeZone = APP_TIMEZONE) {
  const p = partsInZone(date, timeZone);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/** Chave `YYYY-MM-DD` do dia no fuso do grupo. */
export function dayKey(date: Date, timeZone = APP_TIMEZONE) {
  const p = partsInZone(date, timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Ano e mês (1-12) atuais no fuso do grupo. */
export function currentYearMonth(now = new Date(), timeZone = APP_TIMEZONE) {
  const p = partsInZone(now, timeZone);
  return { year: p.year, month: p.month };
}

/** Lê `?mes=YYYY-MM`. Retorna null se inválido. */
export function parseYearMonth(value: string | undefined | null) {
  const m = /^(\d{4})-(\d{2})$/.exec(value ?? "");
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

export function shiftMonth(year: number, month: number, delta: number) {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function formatYearMonth(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export type CalendarDay = { key: string; day: number; inMonth: boolean };

/**
 * Grade do mês em semanas (domingo a sábado), incluindo os dias
 * do mês anterior/seguinte que completam a primeira e a última semana.
 */
export function monthGrid(year: number, month: number): CalendarDay[][] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leading = first.getUTCDay();
  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7;

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < totalCells; i++) {
    const date = new Date(Date.UTC(year, month - 1, 1 - leading + i));
    const cell: CalendarDay = {
      key: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month - 1,
    };
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push(cell);
  }
  return weeks;
}

/** Intervalo UTC que cobre toda a grade do mês, para buscar eventos. */
export function monthGridRange(year: number, month: number, timeZone = APP_TIMEZONE) {
  const weeks = monthGrid(year, month);
  const firstKey = weeks[0][0].key;
  const lastKey = weeks[weeks.length - 1][6].key;
  const start = parseLocalDateTime(`${firstKey}T00:00`, timeZone)!;
  const endDay = parseLocalDateTime(`${lastKey}T00:00`, timeZone)!;
  const end = new Date(endDay.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

const dateTimeFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  weekday: "short",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const dateFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "long",
  year: "numeric",
});
const timeFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
});
const monthFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

export const formatDateTime = (d: Date) => dateTimeFmt.format(d);
export const formatDate = (d: Date) => dateFmt.format(d);
export const formatTime = (d: Date) => timeFmt.format(d);
export const formatMonthTitle = (year: number, month: number) =>
  monthFmt.format(new Date(Date.UTC(year, month - 1, 15)));

export function formatEventRange(startsAt: Date, endsAt: Date) {
  const sameDay = dayKey(startsAt) === dayKey(endsAt);
  return sameDay
    ? `${formatDateTime(startsAt)} – ${formatTime(endsAt)}`
    : `${formatDateTime(startsAt)} – ${formatDateTime(endsAt)}`;
}
