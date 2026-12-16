"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Fundo interativo da home: a grade de pixels é uma "imagem" sendo analisada.
 * - O cursor é seguido por uma caixa de detecção com as coordenadas, como num detector de objetos.
 * - Dentro dela, os pixels mais fortes viram pontos-chave ligados entre si (rastreamento de features).
 * - Clique ou toque dispara uma onda de convolução que realça a grade por onde passa.
 * Sem interação, a caixa varre a tela devagar. Com "reduzir movimento", tudo fica estático.
 */
export function RetinaField({
  className,
  cell = 22,
  detector = true,
}: {
  className?: string;
  cell?: number;
  /** Mostra a caixa de detecção e os pontos-chave. */
  detector?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, active: false, last: 0 };
    // "Olhar" suavizado e a caixa, que vem com um pouco mais de atraso.
    const gaze = { x: -9999, y: -9999, strength: 0 };
    const box = { x: -9999, y: -9999, w: 0, h: 0, lock: 0 };
    const waves: { x: number; y: number; t: number }[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const k0 = Math.min(1, Math.max(0, t));
      const i = k0 < 0.5 ? 0 : 1;
      const k = (k0 - i * 0.5) * 2;
      const c = stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * k));
      return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    };

    // Ruído fixo por célula, para a grade parecer imagem e não papel quadriculado.
    const seed = (x: number, y: number) => {
      const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return s - Math.floor(s);
    };

    const WAVE_MS = 1600;
    const waveBoost = (x: number, y: number, time: number) => {
      let boost = 0;
      for (const w of waves) {
        const age = (time - w.t) / WAVE_MS;
        if (age < 0 || age > 1) continue;
        const front = age * Math.max(width, height) * 0.9;
        const band = Math.abs(Math.hypot(x - w.x, y - w.y) - front);
        // Anel fino com uma borda interna mais fraca: o "kernel" passando.
        boost +=
          Math.max(0, 1 - band / 26) * (1 - age) + Math.max(0, 1 - band / 70) * 0.25 * (1 - age);
      }
      return Math.min(1, boost);
    };

    const corner = (x: number, y: number, dx: number, dy: number, len: number) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * len, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * len);
      ctx.stroke();
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const radius = Math.max(140, Math.min(width, height) * 0.28);

      // Sem ponteiro há 2,5 s: a varredura assume.
      const idle = !pointer.active || time - pointer.last > 2500;
      const scanX = ((time / 9000) % 1) * (width + radius * 2) - radius;
      const scanY = height * (0.45 + Math.sin(time / 2300) * 0.12);
      const target = idle ? { x: scanX, y: scanY } : pointer;
      const ease = idle ? 0.04 : 0.18;
      gaze.x += (target.x - gaze.x) * ease;
      gaze.y += (target.y - gaze.y) * ease;
      gaze.strength += ((idle ? 0.55 : 1) - gaze.strength) * 0.06;

      while (waves.length && time - waves[0].t > WAVE_MS) waves.shift();

      // Pontos-chave: os pixels mais fortes dentro da área analisada.
      const keypoints: { x: number; y: number; s: number }[] = [];
      const cols = Math.ceil(width / cell) + 1;
      const rows = Math.ceil(height / cell) + 1;

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const n = seed(gx, gy);
          const cx = gx * cell + cell / 2;
          const cy = gy * cell + cell / 2;
          const d = Math.hypot(cx - gaze.x, cy - gaze.y);
          const f = Math.max(0, 1 - d / radius) ** 2 * gaze.strength;
          const wv = waves.length ? waveBoost(cx, cy, time) : 0;
          const e = Math.min(1, f + wv * 0.9);

          const base = n > 0.72 ? 0.07 + (n - 0.72) * 0.25 : 0.025;
          const size = (cell * 0.18 + cell * 0.5 * e) * (0.7 + n * 0.5);
          const alpha = Math.min(0.9, base + e * (0.35 + n * 0.55));
          ctx.fillStyle = e > 0.02 ? brand(cx / width, alpha) : `rgba(27,30,92,${base})`;
          ctx.beginPath();
          ctx.roundRect(cx - size / 2, cy - size / 2, size, size, Math.min(3, size / 3));
          ctx.fill();

          if (detector && n > 0.9 && f > 0.18) keypoints.push({ x: cx, y: cy, s: f });
        }
      }

      if (!detector) return;

      // Malha entre pontos-chave vizinhos, como num rastreador de features.
      ctx.lineWidth = 1;
      for (let i = 0; i < keypoints.length; i++) {
        const a = keypoints[i];
        const near = keypoints
          .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
          .filter((o) => o.j !== i && o.d < radius * 0.75)
          .sort((p, q) => p.d - q.d)
          .slice(0, 2);
        for (const { j } of near) {
          if (j < i) continue;
          const b = keypoints[j];
          ctx.strokeStyle = brand(a.x / width, Math.min(a.s, b.s) * 0.55);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const k of keypoints) {
        ctx.strokeStyle = brand(k.x / width, Math.min(0.9, k.s + 0.2));
        ctx.beginPath();
        ctx.arc(k.x, k.y, 5 + k.s * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Caixa de detecção: encolhe e "trava" quando o ponteiro para.
      const still = !idle && time - pointer.last > 350;
      box.lock += ((still ? 1 : 0) - box.lock) * 0.08;
      const size = radius * (1.15 - box.lock * 0.3);
      box.x += (gaze.x - box.x) * 0.12;
      box.y += (gaze.y - box.y) * 0.12;
      box.w += (size - box.w) * 0.1;
      box.h += (size * 0.78 - box.h) * 0.1;
      const left = box.x - box.w / 2;
      const top = box.y - box.h / 2;
      const len = 14 + box.lock * 6;
      ctx.strokeStyle = `rgba(74,49,168,${0.35 + gaze.strength * 0.4})`;
      ctx.lineWidth = 1.5;
      corner(left, top, 1, 1, len);
      corner(left + box.w, top, -1, 1, len);
      corner(left, top + box.h, 1, -1, len);
      corner(left + box.w, top + box.h, -1, -1, len);

      // Mira no centro, só quando travada.
      if (box.lock > 0.05) {
        ctx.strokeStyle = `rgba(74,49,168,${box.lock * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(box.x - 6, box.y);
        ctx.lineTo(box.x + 6, box.y);
        ctx.moveTo(box.x, box.y - 6);
        ctx.lineTo(box.x, box.y + 6);
        ctx.stroke();
      }

      // Rótulo do detector, colado no canto de cima.
      const label = idle
        ? "procurando…"
        : `x ${Math.round(Math.max(0, box.x))} · y ${Math.round(Math.max(0, box.y))} · ${keypoints.length} pontos`;
      ctx.font = "500 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      const tw = ctx.measureText(label).width + 12;
      const ly = top - 20 < 0 ? top + 4 : top - 20;
      ctx.fillStyle = `rgba(74,49,168,${0.75 + box.lock * 0.2})`;
      ctx.beginPath();
      ctx.roundRect(left, ly, tw, 18, 3);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(label, left + 6, ly + 12.5);
    };

    const loop = (time: number) => {
      if (visible && !document.hidden) draw(time);
      raf = requestAnimationFrame(loop);
    };

    const local = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, h: rect.height, w: rect.width };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = p.y >= 0 && p.y <= p.h;
      pointer.last = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      // Cliques em links e botões continuam sendo só cliques.
      if ((e.target as Element | null)?.closest("a, button, input, select, textarea, summary"))
        return;
      const p = local(e);
      if (p.y < 0 || p.y > p.h || p.x < 0 || p.x > p.w) return;
      onMove(e);
      waves.push({ x: p.x, y: p.y, t: performance.now() });
      if (waves.length > 4) waves.shift();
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
      gaze.x = box.x = width * 0.72;
      gaze.y = box.y = height * 0.45;
      gaze.strength = 0.6;
      draw(0);
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [cell, detector]);

  return (
    <canvas ref={ref} aria-hidden className={cn("pointer-events-none size-full", className)} />
  );
}
