"use client";

import { Camera } from "lucide-react";
import { useActionState, useRef } from "react";
import { FormMessage } from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { removeAvatar, updateAvatar } from "../avatar-actions";

/** Escolher a foto já envia: um clique, sem botão "salvar". */
export function AvatarForm({ hasPhoto }: { hasPhoto: boolean }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(updateAvatar, initialActionState);
  return (
    <div className="flex flex-col items-center gap-2">
      <form ref={ref} action={action}>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold hover:border-violet/40 hover:text-violet">
          <Camera className="size-4" aria-hidden />
          {pending ? "Enviando…" : hasPhoto ? "Trocar foto" : "Adicionar foto"}
          <input
            type="file"
            name="avatar"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={() => ref.current?.requestSubmit()}
          />
        </label>
      </form>
      {hasPhoto && (
        <form action={removeAvatar}>
          <button type="submit" className="text-xs text-ink-soft hover:text-danger">
            Remover foto
          </button>
        </form>
      )}
      <FormMessage state={state} />
    </div>
  );
}
