/** Elementos do cartaz do evento: quadradinhos de pixel e traços de circuito. */

export function PixelField({ className }: { className?: string }) {
  // Grade fixa (sem aleatoriedade) para não mudar entre servidor e navegador.
  const cells: { x: number; y: number; o: number }[] = [];
  for (let y = 0; y < 14; y++) {
    for (let x = 0; x < 9; x++) {
      const v = (x * 7 + y * 13 + x * y) % 11;
      if (v < 4 + Math.floor(x / 3)) cells.push({ x, y, o: 0.25 + ((v + y) % 5) * 0.12 });
    }
  }
  return (
    <svg viewBox="0 0 270 420" className={className} aria-hidden>
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x * 30}
          y={c.y * 30}
          width="20"
          height="20"
          rx="3"
          fill="#c9a8ef"
          opacity={c.o}
        />
      ))}
    </svg>
  );
}

export function CircuitLines({ className }: { className?: string }) {
  const paths = [
    "M10 0 V60 L40 90 V300",
    "M50 0 V120 L80 150 V260 L120 300",
    "M0 340 L60 280 H160 L200 240",
    "M0 400 L90 310 H230",
    "M40 420 L120 340 H200",
  ];
  const dots = [
    [40, 300],
    [120, 300],
    [200, 240],
    [230, 310],
    [200, 340],
    [10, 0],
    [50, 0],
  ];
  return (
    <svg viewBox="0 0 260 420" className={className} fill="none" aria-hidden>
      {paths.map((d) => (
        <path
          key={d}
          d={d}
          stroke="#7b3fb8"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.55"
        />
      ))}
      {dots.map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="6"
          fill="#fff"
          stroke="#7b3fb8"
          strokeWidth="2.5"
          opacity="0.7"
        />
      ))}
    </svg>
  );
}
