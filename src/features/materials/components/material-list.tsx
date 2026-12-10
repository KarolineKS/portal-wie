import type { Material } from "@/db/schema";
import { formatBytes } from "@/lib/uploads";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteMaterial } from "../actions";

type Item = Pick<Material, "id" | "title" | "kind" | "url" | "fileName" | "sizeBytes">;

export function materialHref(m: Pick<Material, "id" | "kind" | "url">) {
  return m.kind === "link" ? m.url! : `/api/arquivos/${m.id}`;
}

export function MaterialList({ items, canDelete = false }: { items: Item[]; canDelete?: boolean }) {
  return (
    <ul className="divide-line border-line divide-y overflow-hidden rounded-2xl border bg-white">
      {items.map((m) => (
        <li key={m.id} className="flex items-center gap-3 px-4 py-3">
          <span
            aria-hidden
            className="bg-mist text-violet grid size-9 shrink-0 place-items-center rounded-lg font-mono text-[10px] font-semibold uppercase"
          >
            {m.kind === "link" ? "link" : (m.fileName?.split(".").pop() ?? "arq")}
          </span>
          <a
            href={materialHref(m)}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-violet min-w-0 flex-1"
          >
            <span className="block truncate font-medium">{m.title}</span>
            <span className="text-ink-soft block truncate text-xs">
              {m.kind === "link"
                ? new URL(m.url!).hostname
                : `${m.fileName} · ${formatBytes(m.sizeBytes)}`}
            </span>
          </a>
          {canDelete && (
            <form action={deleteMaterial.bind(null, m.id)}>
              <SubmitButton
                variant="ghost"
                pendingLabel="…"
                confirm={`Remover "${m.title}"?`}
                className="text-danger"
              >
                Remover
              </SubmitButton>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
