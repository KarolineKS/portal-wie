import { describe, expect, it } from "vitest";
import {
  dayKey,
  formatRelative,
  dateFormat,
  normalizeTimeZone,
  monthGrid,
  monthGridRange,
  parseLocalDateTime,
  parseYearMonth,
  shiftMonth,
  toLocalInputValue,
} from "./dates";

describe("parseLocalDateTime", () => {
  it("interpreta o horário no fuso de São Paulo (UTC-3)", () => {
    expect(parseLocalDateTime("2025-03-10T19:30")?.toISOString()).toBe("2025-03-10T22:30:00.000Z");
  });

  it("rejeita formatos inválidos", () => {
    expect(parseLocalDateTime("10/03/2025 19:30")).toBeNull();
    expect(parseLocalDateTime("")).toBeNull();
  });

  it("faz o caminho de volta com toLocalInputValue", () => {
    const value = "2025-12-31T23:15";
    expect(toLocalInputValue(parseLocalDateTime(value)!)).toBe(value);
  });
});

describe("dayKey", () => {
  it("usa o dia local, não o dia UTC", () => {
    // 01:00 UTC do dia 11 ainda é dia 10 em São Paulo
    expect(dayKey(new Date("2025-03-11T01:00:00Z"))).toBe("2025-03-10");
  });
});

describe("monthGrid", () => {
  it("monta semanas completas de domingo a sábado", () => {
    const weeks = monthGrid(2025, 2); // fevereiro de 2025 começa num sábado
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][6]).toEqual({ key: "2025-02-01", day: 1, inMonth: true });
    expect(weeks[0][0].inMonth).toBe(false);
    expect(weeks.flat().filter((d) => d.inMonth)).toHaveLength(28);
  });

  it("cobre a grade inteira no intervalo de busca", () => {
    const { start, end } = monthGridRange(2025, 2);
    expect(start.toISOString()).toBe("2025-01-26T03:00:00.000Z");
    expect(end.toISOString()).toBe("2025-03-02T03:00:00.000Z");
  });
});

describe("mês na URL", () => {
  it("valida ?mes=YYYY-MM", () => {
    expect(parseYearMonth("2025-07")).toEqual({ year: 2025, month: 7 });
    expect(parseYearMonth("2025-13")).toBeNull();
    expect(parseYearMonth(undefined)).toBeNull();
  });

  it("avança e volta meses atravessando o ano", () => {
    expect(shiftMonth(2025, 12, 1)).toEqual({ year: 2026, month: 1 });
    expect(shiftMonth(2025, 1, -1)).toEqual({ year: 2024, month: 12 });
  });
});

describe("formatRelative", () => {
  const now = new Date("2026-03-10T15:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);

  it("diz agora, minutos, horas e dias", () => {
    expect(formatRelative(ago(10_000), now)).toBe("agora");
    expect(formatRelative(ago(5 * 60_000), now)).toBe("há 5 minutos");
    expect(formatRelative(ago(3 * 3_600_000), now)).toBe("há 3 horas");
    expect(formatRelative(ago(24 * 3_600_000), now)).toBe("ontem");
  });

  it("mostra a data depois de uma semana", () => {
    expect(formatRelative(ago(10 * 86_400_000), now)).toMatch(/fev/);
  });
});

describe("normalizeTimeZone", () => {
  it("aceita fusos IANA e cai no da organização se for inválido", () => {
    expect(normalizeTimeZone("America/Rio_Branco")).toBe("America/Rio_Branco");
    expect(normalizeTimeZone("Marte/Olympus")).toBe("America/Sao_Paulo");
    expect(normalizeTimeZone(undefined)).toBe("America/Sao_Paulo");
  });
});

describe("dateFormat", () => {
  it("muda o dia no calendário conforme o fuso", () => {
    // 01:30 UTC do dia 11 ainda é dia 10 no Brasil.
    const d = new Date("2026-03-11T01:30:00Z");
    expect(dateFormat("America/Sao_Paulo").dayKey(d)).toBe("2026-03-10");
    expect(dateFormat("Europe/Lisbon").dayKey(d)).toBe("2026-03-11");
  });
});
