export const FILTERS = [
  {
    key: "gray",
    label: "Tons de cinza",
    detail: "Combine os canais de cor para enxergar só a luminosidade.",
    op: "Y = 0,299R + 0,587G + 0,114B",
  },
  {
    key: "sobel",
    label: "Sobel",
    detail: "Encontre contornos onde a luminosidade muda de um pixel para o outro.",
    op: "|G| = √(Gx² + Gy²) · kernel 3×3",
  },
  {
    key: "threshold",
    label: "Limiar",
    detail: "Separe regiões claras e escuras com um corte de luminosidade.",
    op: "f(x, y) = 255 se Y > 128",
  },
  {
    key: "pixel",
    label: "Amostragem",
    detail: "Troque os detalhes pela cor média de cada bloco de pixels.",
    op: "bloco 12×12 · média por bloco",
  },
] as const;

export type FilterKey = (typeof FILTERS)[number]["key"];

/** Aplica o filtro sobre a imagem já composta no fundo claro. */
export function applyFilter(src: ImageData, key: FilterKey): ImageData {
  const { width: w, height: h, data } = src;
  const out = new ImageData(w, h);
  const o = out.data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }

  if (key === "gray" || key === "threshold") {
    for (let i = 0; i < w * h; i++) {
      const v = key === "gray" ? gray[i] : gray[i] > 128 ? 255 : 0;
      o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v;
      o[i * 4 + 3] = 255;
    }
    return out;
  }

  if (key === "pixel") {
    const b = 12;
    for (let by = 0; by < h; by += b) {
      for (let bx = 0; bx < w; bx += b) {
        let r = 0,
          g = 0,
          bl = 0,
          n = 0;
        for (let y = by; y < Math.min(h, by + b); y++) {
          for (let x = bx; x < Math.min(w, bx + b); x++) {
            const i = (y * w + x) * 4;
            r += data[i];
            g += data[i + 1];
            bl += data[i + 2];
            n++;
          }
        }
        for (let y = by; y < Math.min(h, by + b); y++) {
          for (let x = bx; x < Math.min(w, bx + b); x++) {
            const i = (y * w + x) * 4;
            // Uma linha de 1 px entre os blocos deixa a grade de amostragem visível.
            const edge = x === bx || y === by;
            o[i] = edge ? 232 : r / n;
            o[i + 1] = edge ? 232 : g / n;
            o[i + 2] = edge ? 240 : bl / n;
            o[i + 3] = 255;
          }
        }
      }
    }
    return out;
  }

  // Sobel: bordas claras sobre fundo escuro.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let mag = 0;
      if (x > 0 && y > 0 && x < w - 1 && y < h - 1) {
        const p = (dx: number, dy: number) => gray[i + dy * w + dx];
        const gx = -p(-1, -1) - 2 * p(-1, 0) - p(-1, 1) + p(1, -1) + 2 * p(1, 0) + p(1, 1);
        const gy = -p(-1, -1) - 2 * p(0, -1) - p(1, -1) + p(-1, 1) + 2 * p(0, 1) + p(1, 1);
        mag = Math.min(255, Math.hypot(gx, gy) * 0.9);
      }
      const t = x / w;
      const k = mag / 255;
      o[i * 4] = 20 + k * (t < 0.5 ? 120 + t * 140 : 190);
      o[i * 4 + 1] = 22 + k * (190 - t * 120);
      o[i * 4 + 2] = 58 + k * 197;
      o[i * 4 + 3] = 255;
    }
  }
  return out;
}
