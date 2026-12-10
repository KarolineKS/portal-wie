import { randomInt } from "node:crypto";
import { describe, expect, it } from "vitest";
import { drawWinners } from "./draw";

describe("drawWinners", () => {
  it("devolve a quantidade pedida, sem repetir", () => {
    const winners = drawWinners(["a", "b", "c", "d", "e"], 3, randomInt);
    expect(winners).toHaveLength(3);
    expect(new Set(winners).size).toBe(3);
  });

  it("limita ao número de candidatas", () => {
    expect(drawWinners(["a", "b"], 5, randomInt)).toHaveLength(2);
    expect(drawWinners([], 1, randomInt)).toEqual([]);
  });

  it("usa a fonte de aleatoriedade recebida", () => {
    // sempre escolhe o último da faixa restante
    expect(drawWinners(["a", "b", "c"], 2, (max) => max - 1)).toEqual(["c", "a"]);
  });

  it("dá chances iguais para todas", () => {
    const counts = { a: 0, b: 0, c: 0, d: 0 };
    for (let i = 0; i < 8000; i++) {
      const [w] = drawWinners(["a", "b", "c", "d"] as const, 1, randomInt);
      counts[w]++;
    }
    for (const value of Object.values(counts)) {
      expect(value).toBeGreaterThan(1700);
      expect(value).toBeLessThan(2300);
    }
  });
});
