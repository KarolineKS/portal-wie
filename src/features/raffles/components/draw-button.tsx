"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/action-state";
import { drawRaffle } from "../admin-actions";

export function DrawButton({
  raffleId,
  eligibleCount,
}: {
  raffleId: string;
  eligibleCount: number;
}) {
  const [state, action] = useActionState(drawRaffle.bind(null, raffleId), initialActionState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton
          pendingLabel="Sorteando…"
          confirm="Sortear agora? O resultado fica público e não pode ser refeito."
        >
          Sortear agora
        </SubmitButton>
        <span className="text-ink-soft text-sm">{eligibleCount} participante(s) concorrendo</span>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
