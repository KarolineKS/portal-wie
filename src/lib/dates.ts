/**
 * Utilitários de data. No banco tudo fica em UTC; na tela, cada pessoa vê e digita
 * horários no próprio fuso (ver `src/lib/timezone.ts`). `APP_TIMEZONE` é o fuso da
 * organização, usado quando o da pessoa ainda não é conhecido e nos certificados.
 */
export const APP_TIMEZONE = "America/Sao_Paulo";

/** Devolve o fuso IANA se ele for válido (ex.: "America/Rio_Branco"); senão, o da organização. */
export function normalizeTimeZone(value: string | null | undefined): string {
  if (!value || value.length > 64) return APP_TIMEZONE;
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    return APP_TIMEZONE;
  }
}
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

const monthFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
export const formatMonthTitle = (year: number, month: number) =>
  monthFmt.format(new Date(Date.UTC(year, month - 1, 15)));

const relativeFmt = new Intl.RelativeTimeFormat(APP_LOCALE, { numeric: "auto" });

function buildDateFormat(timeZone: string) {
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(APP_LOCALE, { timeZone, ...options });
  const dateTimeFmt = fmt({
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateFmt = fmt({ day: "2-digit", month: "long", year: "numeric" });
  const timeFmt = fmt({ hour: "2-digit", minute: "2-digit" });
  const dayFmt = fmt({ day: "2-digit" });
  const monthShortFmt = fmt({ month: "short" });
  const weekdayFmt = fmt({ weekday: "long" });
  const zoneFmt = fmt({ timeZoneName: "longGeneric" });

  const dateTime = (d: Date) => dateTimeFmt.format(d);
  const date = (d: Date) => dateFmt.format(d);
  const time = (d: Date) => timeFmt.format(d);
  const key = (d: Date) => dayKey(d, timeZone);

  return {
    timeZone,
    dateTime,
    date,
    time,
    /** Dia do mês com dois dígitos ("05"). */
    day: (d: Date) => dayFmt.format(d),
    /** Mês abreviado sem ponto ("mar"). */
    monthShort: (d: Date) => monthShortFmt.format(d).replace(".", ""),
    weekday: (d: Date) => weekdayFmt.format(d),
    dayKey: key,
    /** Nome do fuso para mostrar na tela, ex.: "Horário de Brasília". */
    zoneName: () =>
      zoneFmt.formatToParts(new Date()).find((p) => p.type === "timeZoneName")?.value ?? timeZone,
    eventRange: (startsAt: Date, endsAt: Date) =>
      key(startsAt) === key(endsAt)
        ? `${dateTime(startsAt)} – ${time(endsAt)}`
        : `${dateTime(startsAt)} – ${dateTime(endsAt)}`,
    /** "agora", "há 5 minutos", "ontem"; depois de uma semana, a data. */
    relative: (d: Date, now: Date) => {
      const minutes = Math.round((d.getTime() - now.getTime()) / 60_000);
      if (minutes > -1) return "agora";
      if (minutes > -60) return relativeFmt.format(minutes, "minute");
      const hours = Math.round(minutes / 60);
      if (hours > -24) return relativeFmt.format(hours, "hour");
      const days = Math.round(hours / 24);
      if (days > -7) return relativeFmt.format(days, "day");
      return date(d);
    },
    currentYearMonth: (now = new Date()) => currentYearMonth(now, timeZone),
    monthGridRange: (year: number, month: number) => monthGridRange(year, month, timeZone),
    parseLocal: (value: string) => parseLocalDateTime(value, timeZone),
    toInput: (d: Date) => toLocalInputValue(d, timeZone),
  };
}

export type DateFormat = ReturnType<typeof buildDateFormat>;

const formats = new Map<string, DateFormat>();

/** Formatadores de data num fuso. Os `Intl` são caros, então ficam guardados por fuso. */
export function dateFormat(timeZone: string = APP_TIMEZONE): DateFormat {
  let f = formats.get(timeZone);
  if (!f) {
    f = buildDateFormat(timeZone);
    formats.set(timeZone, f);
  }
  return f;
}

// Atalhos no fuso da organização (certificados, testes e textos fora de uma requisição).
const org = dateFormat(APP_TIMEZONE);
export const formatDateTime = org.dateTime;
export const formatDate = org.date;
export const formatTime = org.time;
export const formatRelative = org.relative;
export const formatEventRange = org.eventRange;
