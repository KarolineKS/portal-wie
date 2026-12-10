"use client";

import {
  CheckCircle2,
  FileUp,
  Film,
  FileText,
  Loader2,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { inputBaseClass } from "@/components/ui/form";
import {
  ALLOWED_EXTENSIONS,
  formatBytes,
  isAllowedExtension,
  isVideoName,
  titleFromFileName,
} from "@/lib/uploads";

type Item = {
  id: string;
  file: File;
  title: string;
  status: "ready" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
};

/** Envia um arquivo cru para a rota de upload, informando o progresso. */
function send(item: Item, eventId: string | null, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads/material");
    xhr.setRequestHeader("x-event-id", encodeURIComponent(eventId ?? ""));
    xhr.setRequestHeader("x-file-name", encodeURIComponent(item.file.name));
    xhr.setRequestHeader("x-title", encodeURIComponent(item.title));
    xhr.setRequestHeader("content-type", "application/octet-stream");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let message = "Não foi possível enviar.";
      try {
        message = JSON.parse(xhr.responseText).error ?? message;
      } catch {}
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error("A conexão caiu durante o envio. Tente de novo."));
    xhr.send(item.file);
  });
}

export function FileUploader({
  eventId,
  maxMb,
  videoMaxMb,
}: {
  eventId: string | null;
  maxMb: number;
  videoMaxMb: number;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const busy = items.some((i) => i.status === "uploading");

  const update = (id: string, patch: Partial<Item>) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const add = (files: FileList | File[]) => {
    const next: Item[] = [...files].map((file) => {
      const limit = (isVideoName(file.name) ? videoMaxMb : maxMb) * 1024 * 1024;
      const error = !isAllowedExtension(file.name)
        ? "Tipo de arquivo não permitido."
        : file.size > limit
          ? `Passa do limite de ${isVideoName(file.name) ? videoMaxMb : maxMb} MB.`
          : undefined;
      return {
        id: crypto.randomUUID(),
        file,
        title: titleFromFileName(file.name),
        status: error ? "error" : "ready",
        progress: 0,
        error,
      };
    });
    setItems((list) => [...list.filter((i) => i.status !== "done"), ...next]);
  };

  const uploadAll = async () => {
    for (const item of items.filter((i) => i.status === "ready")) {
      update(item.id, { status: "uploading", progress: 0 });
      try {
        await send(item, eventId, (progress) => update(item.id, { progress }));
        update(item.id, { status: "done", progress: 1 });
      } catch (error) {
        update(item.id, { status: "error", error: (error as Error).message });
      }
    }
    router.refresh();
  };

  const ready = items.filter((i) => i.status === "ready").length;

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition",
          dragging ? "border-violet bg-violet/5" : "border-line bg-mist/50 hover:border-violet/50",
        )}
      >
        <UploadCloud className="size-8 text-violet" aria-hidden />
        <span className="font-semibold">Arraste arquivos aqui ou clique para escolher</span>
        <span className="text-xs text-ink-soft">
          Vídeos até{" "}
          {videoMaxMb >= 1024 ? `${(videoMaxMb / 1024).toFixed(0)} GB` : `${videoMaxMb} MB`} ·
          demais arquivos até {maxMb} MB · dá para mandar vários de uma vez
        </span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ALLOWED_EXTENSIONS.map((x) => `.${x}`).join(",")}
        className="sr-only"
        aria-label="Escolher arquivos"
        onChange={(e) => {
          if (e.target.files) add(e.target.files);
          e.target.value = "";
        }}
      />

      {items.length > 0 && (
        <ul className="flex flex-col gap-2">
          {items.map((item) => {
            const Icon = isVideoName(item.file.name)
              ? Film
              : item.file.name.toLowerCase().endsWith(".pdf")
                ? FileText
                : FileUp;
            return (
              <li key={item.id} className="rounded-xl border border-line bg-white p-3">
                <div className="flex items-center gap-3">
                  <Icon className="size-5 shrink-0 text-violet" aria-hidden />
                  <div className="min-w-0 flex-1">
                    {item.status === "ready" ? (
                      <input
                        value={item.title}
                        onChange={(e) => update(item.id, { title: e.target.value })}
                        aria-label={`Título de ${item.file.name}`}
                        maxLength={160}
                        className={cn(inputBaseClass, "w-full py-1.5")}
                      />
                    ) : (
                      <p className="truncate font-semibold">{item.title}</p>
                    )}
                    <p className="mt-0.5 truncate text-xs text-ink-soft">
                      {item.file.name} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                  {item.status === "done" && (
                    <CheckCircle2 className="size-5 text-success" aria-label="Enviado" />
                  )}
                  {item.status === "uploading" && (
                    <Loader2 className="size-5 animate-spin text-violet" aria-label="Enviando" />
                  )}
                  {item.status === "error" && (
                    <XCircle className="size-5 text-danger" aria-label="Erro" />
                  )}
                  {(item.status === "ready" || item.status === "error") && (
                    <button
                      type="button"
                      onClick={() => setItems((list) => list.filter((i) => i.id !== item.id))}
                      aria-label={`Tirar ${item.file.name} da lista`}
                      className="rounded-lg p-1 text-ink-soft hover:bg-mist hover:text-ink"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
                {item.status === "uploading" && (
                  <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist"
                    role="progressbar"
                    aria-valuenow={Math.round(item.progress * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-violet transition-[width]"
                      style={{ width: `${item.progress * 100}%` }}
                    />
                  </div>
                )}
                {item.error && <p className="mt-1.5 text-xs text-danger">{item.error}</p>}
              </li>
            );
          })}
        </ul>
      )}

      {ready > 0 && (
        <button
          type="button"
          onClick={uploadAll}
          disabled={busy}
          className={buttonClass("brand", "self-start")}
        >
          {busy ? "Enviando…" : `Enviar ${ready} ${ready === 1 ? "arquivo" : "arquivos"}`}
        </button>
      )}
      {busy && <p className="text-xs text-ink-soft">Não feche a página até o envio terminar.</p>}
    </div>
  );
}
