"use client";

import { Search } from "lucide-react";
import { useState } from "react";

/**
 * Busca por nome, e-mail ou curso na lista abaixo. Filtra no navegador escondendo
 * as linhas com `data-search`, então funciona mesmo com a lista vinda do servidor.
 */
export function MemberFilter({ listId }: { listId: string }) {
  const [shown, setShown] = useState<number | null>(null);
  return (
    <div className="flex items-center gap-3">
      <label className="flex flex-1 items-center gap-2 rounded-lg border border-line-strong bg-white px-3 focus-within:border-violet focus-within:ring-3 focus-within:ring-violet/15">
        <Search className="size-4 text-ink-faint" aria-hidden />
        <span className="sr-only">Buscar participante</span>
        <input
          type="search"
          placeholder="Buscar por nome, e-mail ou curso"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-ink-faint"
          onChange={(e) => {
            const q = e.currentTarget.value.trim().toLowerCase();
            const rows = document.querySelectorAll<HTMLElement>(`#${listId} [data-search]`);
            let n = 0;
            rows.forEach((row) => {
              const match = !q || row.dataset.search!.includes(q);
              row.hidden = !match;
              if (match) n++;
            });
            setShown(q ? n : null);
          }}
        />
      </label>
      {shown !== null && (
        <span aria-live="polite" className="tabular text-sm text-ink-soft">
          {shown} {shown === 1 ? "encontrada" : "encontradas"}
        </span>
      )}
    </div>
  );
}
