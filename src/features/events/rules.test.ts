import { describe, expect, it } from "vitest";
import {
  eventPhase,
  generateCheckinCode,
  checkinWindow,
  googleCalendarUrl,
  isCheckinOpen,
  normalizeCode,
} from "./rules";

const event = {
  startsAt: new Date("2025-05-10T22:00:00Z"),
  endsAt: new Date("2025-05-11T00:00:00Z"),
};

describe("eventPhase", () => {
  it("classifica antes, durante e depois", () => {
    expect(eventPhase(event, new Date("2025-05-10T21:00:00Z"))).toBe("upcoming");
    expect(eventPhase(event, new Date("2025-05-10T23:00:00Z"))).toBe("live");
    expect(eventPhase(event, new Date("2025-05-11T01:00:00Z"))).toBe("past");
  });
});

describe("isCheckinOpen", () => {
  it("abre 30 min antes e fecha 24 h depois do fim", () => {
    expect(isCheckinOpen(event, new Date("2025-05-10T21:20:00Z"))).toBe(false);
    expect(isCheckinOpen(event, new Date("2025-05-10T21:30:00Z"))).toBe(true);
    expect(isCheckinOpen(event, new Date("2025-05-12T00:00:00Z"))).toBe(true);
    expect(isCheckinOpen(event, new Date("2025-05-12T00:00:01Z"))).toBe(false);
  });
});

describe("códigos de check-in", () => {
  it("ignora espaços e caixa", () => {
    expect(normalizeCode(" ab 12c ")).toBe("AB12C");
  });

  it("gera códigos sem caracteres ambíguos", () => {
    const code = generateCheckinCode(() => 0, 6);
    expect(code).toBe("AAAAAA");
    expect(generateCheckinCode((max) => max - 1)).toMatch(/^[2-9A-Z]{6}$/);
  });
});

describe("googleCalendarUrl", () => {
  it("usa datas em UTC no formato do Google", () => {
    const url = new URL(googleCalendarUrl({ title: "Aula", ...event }));
    expect(url.searchParams.get("dates")).toBe("20250510T220000Z/20250511T000000Z");
    expect(url.searchParams.get("text")).toBe("Aula");
  });
});

describe("checkinWindow", () => {
  it("abre 30 min antes e fecha 24 h depois do fim", () => {
    const w = checkinWindow(event);
    expect(w.opensAt.toISOString()).toBe("2025-05-10T21:30:00.000Z");
    expect(w.closesAt.toISOString()).toBe("2025-05-12T00:00:00.000Z");
  });
});
