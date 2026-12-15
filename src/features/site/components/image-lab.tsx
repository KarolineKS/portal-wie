"use client";

import { ArrowLeftRight, Expand, Focus, ImagePlus, RotateCcw, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import iris from "../../../../public/site/iris.webp";
import { applyFilter, FILTERS, type FilterKey } from "../image-filters";
import "./optics.css";

type Sample = {
  title: string;
  original: ImageData;
  filtered: Record<FilterKey, ImageData>;
};

function readSample(img: HTMLImageElement, title: string): Sample {
  const scale = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
  const buffer = document.createElement("canvas");
  buffer.width = Math.max(1, Math.round(img.naturalWidth * scale));
  buffer.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = buffer.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, buffer.width, buffer.height);
  ctx.drawImage(img, 0, 0, buffer.width, buffer.height);
  const original = ctx.getImageData(0, 0, buffer.width, buffer.height);
  const filtered = {
    gray: applyFilter(original, "gray"),
    sobel: applyFilter(original, "sobel"),
    threshold: applyFilter(original, "threshold"),
    pixel: applyFilter(original, "pixel"),
  };
  return { title, original, filtered };
}

function PixelCanvas({
  pixels,
  className,
  style,
}: {
  pixels: ImageData;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    ref.current?.getContext("2d")?.putImageData(pixels, 0, 0);
  }, [pixels]);
  return (
    <canvas
      aria-hidden
      ref={ref}
      width={pixels.width}
      height={pixels.height}
      className={className}
      style={style}
    />
  );
}

type Point = { x: number; y: number };
function pointerPosition(e: React.PointerEvent<HTMLElement>): Point {
  const rect = e.currentTarget.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
    y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
  };
}

function movePoint(
  e: React.KeyboardEvent,
  point: Point,
  set: (value: Point) => void,
  dx: number,
  dy: number,
) {
  const steps: Record<string, [number, number]> = {
    ArrowLeft: [-dx, 0],
    ArrowRight: [dx, 0],
    ArrowUp: [0, -dy],
    ArrowDown: [0, dy],
  };
  const step = steps[e.key];
  if (!step) return;
  e.preventDefault();
  set({
    x: Math.max(0, Math.min(1, point.x + step[0])),
    y: Math.max(0, Math.min(1, point.y + step[1])),
  });
}

export function ImageLab() {
  const [specimen, setSpecimen] = useState<Sample | null>(null);
  const [sample, setSample] = useState<Sample | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterKey>("sobel");
  const [lens, setLens] = useState<Point>({ x: 0.57, y: 0.45 });
  const [point, setPoint] = useState<Point>({ x: 0.5, y: 0.5 });
  const [split, setSplit] = useState(55);
  const [inspect, setInspect] = useState(false);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const chosen = FILTERS.find((f) => f.key === filter)!;
  const active = sample ?? specimen;
  const original = active?.original;
  const x = Math.round(point.x * ((original?.width ?? 1) - 1));
  const y = Math.round(point.y * ((original?.height ?? 1) - 1));
  const offset = original ? 4 * (original.width * y + x) : 0;
  const rgb = original ? Array.from(original.data.subarray(offset, offset + 3)) : [];

  useEffect(() => {
    let current = true;
    const img = new window.Image();
    const url = file ? URL.createObjectURL(file) : iris.src;
    img.onload = () => {
      if (!current) return;
      try {
        const next = readSample(img, file?.name ?? "Íris");
        if (file) setSample(next);
        else {
          setSpecimen(next);
          setSample(null);
        }
        setError("");
      } catch {
        setError("Não foi possível processar a imagem neste navegador.");
      }
    };
    img.onerror = () => {
      if (current)
        setError("Não foi possível abrir a imagem. Escolha um arquivo JPEG, PNG ou WebP.");
    };
    img.src = url;
    return () => {
      current = false;
      img.onload = null;
      img.onerror = null;
      if (file) URL.revokeObjectURL(url);
    };
  }, [file]);

  function openStudio() {
    setOpen(true);
    dialog.current?.showModal();
  }

  return (
    <section id="laboratorio" className="optics" aria-labelledby="vision-title">
      <div className="optics-cover">
        <div
          className="optics-image"
          style={
            {
              "--lens-x": lens.x * 100 + "%",
              "--lens-y": lens.y * 100 + "%",
            } as React.CSSProperties
          }
        >
          <Image
            src={iris}
            alt="Íris em tons de cobre e violeta, ampliada para revelar suas fibras."
            fill
            sizes="(min-width: 800px) 67vw, 100vw"
            preload
            className="object-cover"
          />
          {specimen && (
            <>
              <PixelCanvas pixels={specimen.filtered[filter]} className="optics-filter" />
              <span className="optics-ring" aria-hidden />
            </>
          )}
          <button
            type="button"
            aria-label="Mover lente com as setas. Abrir laboratório com Enter"
            className="optics-lens-control"
            onPointerMove={(e) => {
              if (e.pointerType !== "touch") setLens(pointerPosition(e));
            }}
            onPointerDown={(e) => setLens(pointerPosition(e))}
            onKeyDown={(e) => movePoint(e, lens, setLens, 0.025, 0.025)}
            onClick={openStudio}
          />
        </div>
        <div className="optics-intro">
          <h2 id="vision-title">Laboratório de imagem</h2>
          <p>
            Escolha um filtro e passe a lente sobre a íris. Abra o laboratório para comparar o
            resultado com o original ou testar uma foto sua.
          </p>
          <div className="optics-actions">
            <button type="button" onClick={openStudio}>
              <Expand aria-hidden size={17} /> Abrir laboratório
            </button>
          </div>
        </div>
      </div>

      <div className="optics-strip">
        <div className="optics-strip-inner">
          <div className="optics-instruction">
            <Focus aria-hidden size={22} />
            <div>
              <strong>Experimente a lente</strong>
              <span>Mova sobre a íris ou toque para ampliar.</span>
            </div>
          </div>
          <div role="group" aria-label="Lente da abertura" className="optics-presets">
            {FILTERS.map((f) => (
              <button
                type="button"
                key={f.key}
                aria-pressed={f.key === filter}
                onClick={() => setFilter(f.key)}
              >
                {specimen && (
                  <PixelCanvas pixels={specimen.filtered[f.key]} className="optics-thumb" />
                )}
                <span>{f.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={dialog}
        className="optics-dialog"
        aria-labelledby="studio-title"
        onClose={() => setOpen(false)}
      >
        {open && (
          <>
            <header className="studio-header">
              <h2 id="studio-title">
                <Focus aria-hidden />
                Laboratório de imagem
              </h2>
              <button
                type="button"
                aria-label="Fechar laboratório"
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden />
              </button>
            </header>
            <div className="studio-body">
              <div className="studio-view">
                {active && original ? (
                  <>
                    <div
                      className="studio-sample"
                      style={
                        {
                          aspectRatio: original.width + "/" + original.height,
                          "--sample-width": (original.width / original.height) * 48 + "svh",
                          "--sample-mobile-width": (original.width / original.height) * 36 + "svh",
                        } as React.CSSProperties
                      }
                    >
                      <PixelCanvas pixels={original} className="studio-layer" />
                      {inspect ? (
                        <>
                          <span
                            className="studio-crosshair"
                            aria-hidden
                            style={{ left: point.x * 100 + "%", top: point.y * 100 + "%" }}
                          />
                          <button
                            type="button"
                            className="studio-probe"
                            aria-label="Selecionar pixel na imagem original. Use as setas para mover"
                            onPointerMove={(e) => {
                              if (e.pointerType !== "touch") setPoint(pointerPosition(e));
                            }}
                            onPointerDown={(e) => setPoint(pointerPosition(e))}
                            onKeyDown={(e) =>
                              movePoint(
                                e,
                                point,
                                setPoint,
                                1 / Math.max(1, original.width - 1),
                                1 / Math.max(1, original.height - 1),
                              )
                            }
                          />
                        </>
                      ) : (
                        <>
                          <PixelCanvas
                            pixels={active.filtered[filter]}
                            className="studio-layer"
                            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
                          />
                          <span
                            aria-hidden
                            className="studio-divider"
                            style={{ left: split + "%" }}
                          >
                            <ArrowLeftRight size={30} />
                          </span>
                          <input
                            className="image-divider"
                            type="range"
                            min={0}
                            max={100}
                            value={split}
                            aria-label="Comparar a imagem original com o filtro"
                            aria-valuetext={split + "% da imagem original"}
                            onChange={(e) => setSplit(Number(e.target.value))}
                          />
                        </>
                      )}
                    </div>
                    <div className="studio-readout">
                      <span>{active.title}</span>
                      <code>
                        {original.width} × {original.height} px
                      </code>
                    </div>
                  </>
                ) : (
                  <p>{error || "Preparando a imagem…"}</p>
                )}
              </div>
              <div className="studio-tools">
                <div className="studio-mode" role="group" aria-label="Ferramenta">
                  <button type="button" aria-pressed={!inspect} onClick={() => setInspect(false)}>
                    Comparar
                  </button>
                  <button type="button" aria-pressed={inspect} onClick={() => setInspect(true)}>
                    Ler pixel
                  </button>
                </div>
                {inspect ? (
                  <div>
                    <h3>Cor do pixel</h3>
                    <p>
                      Toque em um ponto da imagem original ou use as setas para percorrer os pixels.
                    </p>
                    {original && (
                      <div className="studio-color">
                        <i style={{ backgroundColor: `rgb(${rgb.join(",")})` }} />
                        <div>
                          <code>RGB ({rgb.join(", ")})</code>
                          <code>
                            x {x} · y {y}
                          </code>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <h3>Filtro de imagem</h3>
                    <div className="studio-filters">
                      {FILTERS.map((f) => (
                        <label key={f.key}>
                          <input
                            type="radio"
                            name="studio-filter"
                            value={f.key}
                            checked={filter === f.key}
                            onChange={() => setFilter(f.key)}
                          />
                          {f.label}
                        </label>
                      ))}
                    </div>
                    <p>{chosen.detail} Arraste a divisória para comparar.</p>
                    <code className="studio-formula">{chosen.op}</code>
                  </div>
                )}
                <div className="studio-files">
                  <label>
                    <ImagePlus size={16} aria-hidden />
                    Usar minha imagem
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Usar minha imagem"
                      onChange={(e) => {
                        const selected = e.target.files?.[0];
                        e.target.value = "";
                        if (!selected) return;
                        if (
                          !["image/jpeg", "image/png", "image/webp"].includes(selected.type) ||
                          selected.size > 12 * 1024 * 1024
                        ) {
                          setError("Escolha uma imagem JPEG, PNG ou WebP de até 12 MB.");
                          return;
                        }
                        setError("");
                        setFile(selected);
                      }}
                    />
                  </label>
                  <p>A imagem fica só no seu navegador.</p>
                  {(file || sample) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setSample(null);
                        setError("");
                      }}
                    >
                      <RotateCcw size={14} aria-hidden /> Voltar à íris
                    </button>
                  )}
                  {error && <p role="alert">{error}</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
