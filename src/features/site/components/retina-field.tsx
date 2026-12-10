"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Fundo interativo: uma grade de pixels (como a íris do logo) que se comporta como um sensor.
 * Perto do cursor ou do toque, os pixels crescem e acendem no gradiente da marca.
 * Sem interação, uma linha de varredura passa devagar. Com "reduzir movimento", fica estático.
 */
export function RetinaField({ className, cell = 22 }: { className?: string; cell?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    // Posição suavizada do "olhar" e a posição real do ponteiro.
    const pointer = { x: -9999, y: -9999, active: false, last: 0 };
    const gaze = { x: -9999, y: -9999, strength: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Azul → violeta → magenta do logo.
    const stops = [
      [61, 99, 221],
      [91, 63, 196],
      [180, 54, 201],
    ];
    const brand = (t: number, a: number) => {
      const i = t < 0.5 ? 0 : 1;
      const k = (t - i * 0.5) * 2;
      const c = stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * k));
      return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    };

    // Ruído fixo por célula, para a grade parecer "imagem" e não papel quadriculado.
    const seed = (x: number, y: number) => {
      const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return s - Math.floor(s);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const radius = Math.max(140, Math.min(width, height) * 0.28);

      // Sem ponteiro há 2,5 s: a varredura assume.
      const idle = !pointer.active || time - pointer.last > 2500;
      const scanX = ((time / 9000) % 1) * (width + radius * 2) - radius;
      const target = idle ? { x: scanX, y: height * 0.5 } : pointer;
      const ease = idle ? 0.04 : 0.18;
      gaze.x += (target.x - gaze.x) * ease;
      gaze.y += (target.y - gaze.y) * ease;
      gaze.strength += ((idle ? 0.55 : 1) - gaze.strength) * 0.06;

      const cols = Math.ceil(width / cell) + 1;
      const rows = Math.ceil(height / cell) + 1;
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const n = seed(gx, gy);
          const cx = gx * cell + cell / 2;
          const cy = gy * cell + cell / 2;
          const d = Math.hypot(cx - gaze.x, (cy - gaze.y) * (idle ? 0.35 : 1));
          const f = Math.max(0, 1 - d / radius) ** 2 * gaze.strength;

          // Base: pixels bem apagados, só alguns visíveis, como a textura da íris.
          const base = n > 0.72 ? 0.07 + (n - 0.72) * 0.25 : 0.025;
          const size = (cell * 0.18 + cell * 0.5 * f) * (0.7 + n * 0.5);
          const alpha = Math.min(0.9, base + f * (0.35 + n * 0.55));
          ctx.fillStyle =
            f > 0.02
              ? brand(Math.min(1, Math.max(0, cx / width)), alpha)
              : `rgba(27,30,92,${base})`;
          const r = Math.min(3, size / 3);
          ctx.beginPath();
          ctx.roundRect(cx - size / 2, cy - size / 2, size, size, r);
          ctx.fill();
        }
      }
    };

    const loop = (time: number) => {
      if (visible && !document.hidden) draw(time);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.y >= 0 && pointer.y <= rect.height;
      pointer.last = performance.now();
    };
    const onLeave = () => {
      pointer.active = false;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);

    if (reduce) {
      gaze.x = width * 0.72;
      gaze.y = height * 0.45;
      gaze.strength = 0.6;
      draw(0);
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [cell]);

  return (
    <canvas ref={ref} aria-hidden className={cn("pointer-events-none size-full", className)} />
  );
}
