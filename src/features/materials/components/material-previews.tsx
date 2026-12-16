import { ExternalLink, FileText, FolderOpen, PlayCircle, Presentation, Sheet } from "lucide-react";
import type { Material } from "@/db/schema";
import { isVideoName } from "@/lib/uploads";
import { googleLink } from "../google";
import { RecordingPlayer } from "./recording-player";

type Item = Pick<Material, "id" | "title" | "kind" | "url" | "fileName" | "mimeType">;

/** Materiais que ganham prévia na página da aula: vídeos, PDFs e links do Google. */
export function hasPreview(m: Item) {
  if (m.kind === "recording") return true;
  if (m.kind === "file") return isVideoName(m.fileName) || m.mimeType === "application/pdf";
  return !!googleLink(m.url ?? "");
}

function Frame({
  title,
  href,
  Icon,
  label,
  children,
}: {
  title: string;
  href: string;
  Icon: typeof FileText;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="overflow-hidden rounded-(--radius-card) border border-line bg-white">
      {children}
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-3 text-sm">
        <span className="flex flex-1 items-center gap-2 font-semibold">
          <Icon className="size-4 text-violet" aria-hidden /> {title}
        </span>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-violet hover:underline"
        >
          {label} <ExternalLink className="size-3" aria-hidden />
        </a>
      </figcaption>
    </figure>
  );
}

export function MaterialPreview({ m }: { m: Item }) {
  if (m.kind === "recording") return <RecordingPlayer title={m.title} url={m.url!} />;

  if (m.kind === "file") {
    const src = `/api/arquivos/${m.id}`;
    if (isVideoName(m.fileName)) {
      return (
        <Frame title={m.title} href={src} Icon={PlayCircle} label="Baixar vídeo">
          <video
            controls
            preload="metadata"
            playsInline
            className="aspect-video w-full bg-night"
            src={src}
          />
        </Frame>
      );
    }
    return (
      <Frame title={m.title} href={src} Icon={FileText} label="Abrir PDF">
        <iframe
          src={`${src}#view=FitH`}
          title={m.title}
          loading="lazy"
          className="h-[32rem] w-full bg-mist"
        />
      </Frame>
    );
  }

  const g = googleLink(m.url!)!;
  const Icon =
    g.kind === "folder"
      ? FolderOpen
      : g.kind === "sheets"
        ? Sheet
        : g.kind === "slides"
          ? Presentation
          : FileText;
  return (
    <Frame
      title={m.title}
      href={m.url!}
      Icon={Icon}
      label={`Abrir ${g.kind === "folder" ? "pasta" : "no Google"}`}
    >
      <iframe
        src={g.embedUrl}
        title={m.title}
        loading="lazy"
        allowFullScreen
        className={g.kind === "slides" ? "aspect-video w-full" : "h-[26rem] w-full"}
      />
    </Frame>
  );
}
