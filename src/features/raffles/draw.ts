/**
 * Sorteia `count` itens distintos com Fisher-Yates parcial.
 * `randomInt(max)` deve devolver um inteiro em [0, max); em produção usamos crypto.randomInt.
 */
export function drawWinners<T>(
  candidates: readonly T[],
  count: number,
  randomInt: (max: number) => number,
) {
  const pool = [...candidates];
  const n = Math.min(Math.max(0, count), pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + randomInt(pool.length - i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
