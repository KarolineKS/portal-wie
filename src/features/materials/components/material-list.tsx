import {
  FileText,
  Film,
  FolderOpen,
  Link2,
  PlayCircle,
  Presentation,
  Sheet,
  Trash2,
} from "lucide-react";
import type { Material } from "@/db/schema";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatBytes, isVideoName } from "@/lib/uploads";
import { googleLink } from "../google";
import { deleteMaterial } from "../actions";

type Item = Pick<Material, "id" | "title" | "kind" | "url" | "fileName" | "sizeBytes">;

export function materialHref(m: Pick<Material, "id" | "kind" | "url">) {
  return m.kind === "file" ? `/api/arquivos/${m.id}` : m.url!;
}

const KIND = {
  file: { Icon: FileText, tone: "bg-iris/10 text-iris" },
  link: { Icon: Link2, tone: "bg-violet/10 text-violet" },
  recording: { Icon: PlayCircle, tone: "bg-orchid/10 text-orchid" },
};

function look(m: Item) {
  if (m.kind === "file" && isVideoName(m.fileName))
    return { Icon: Film, tone: "bg-orchid/10 text-orchid" };
  if (m.kind === "link") {
    const g = googleLink(m.url ?? "");
    if (g?.kind === "folder") return { Icon: FolderOpen, tone: "bg-gold/15 text-[#8a6614]" };
    if (g?.kind === "slides") return { Icon: Presentation, tone: "bg-gold/15 text-[#8a6614]" };
    if (g?.kind === "sheets") return { Icon: Sheet, tone: "bg-success/10 text-success" };
    if (g) return { Icon: FileText, tone: "bg-iris/10 text-iris" };
  }
  return KIND[m.kind];
}

function detail(m: Item) {
  if (m.kind === "link") {
    const g = googleLink(m.url ?? "");
    if (g) return g.label;
  }
  if (m.kind === "file") {
    const ext = m.fileName?.split(".").pop()?.toUpperCase();
    return [ext, formatBytes(m.sizeBytes)].filter(Boolean).join(" · ");
  }
  const host = URL.canParse(m.url ?? "") ? new URL(m.url!).hostname.replace(/^www\./, "") : "";
  return m.kind === "recording" ? `Gravação · ${host}` : host;
}

export function MaterialList({ items, canDelete = false }: { items: Item[]; canDelete?: boolean }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
      {items.map((m) => {
        const { Icon, tone } = look(m);
        return (
          <li key={m.id} className="group flex items-center gap-3 px-4 py-3 hover:bg-mist/60">
            <span
              aria-hidden
              className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}
            >
              <Icon className="size-5" />
            </span>
            <a
              href={materialHref(m)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1"
            >
              <span className="block truncate font-semibold group-hover:text-violet">
                {m.title}
              </span>
              <span className="block truncate text-xs text-ink-soft">{detail(m)}</span>
            </a>
            {canDelete && (
              <form action={deleteMaterial.bind(null, m.id)}>
                <SubmitButton
                  variant="ghost"
                  pendingLabel="…"
                  confirm={`Remover "${m.title}"?`}
                  className="px-2 text-danger"
                >
                  <Trash2 className="size-4" aria-hidden />
                  <span className="sr-only sm:not-sr-only">Remover</span>
                </SubmitButton>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
