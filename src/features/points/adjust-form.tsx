"use client";

import { useActionState, useRef } from "react";
import { inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, initialActionState } from "@/lib/action-state";
import { adjustPoints } from "./actions";

export function AdjustPointsForm({ userId }: { userId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await adjustPoints(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const error = state.fieldErrors?.amount?.[0] ?? state.fieldErrors?.reason?.[0] ?? state.error;

  return (
    <form ref={formRef} action={action} className="flex flex-wrap items-start gap-2">
      <input type="hidden" name="userId" value={userId} />
      <input
        name="amount"
        type="number"
        required
        placeholder="+10"
        aria-label="Pontos"
        className={`${inputClass} w-20 font-mono`}
      />
      <input
        name="reason"
        required
        placeholder="Motivo"
        aria-label="Motivo"
        className={`${inputClass} w-44`}
      />
      <SubmitButton variant="secondary" pendingLabel="…">
        Lançar
      </SubmitButton>
      {error && <p className="text-danger w-full text-xs">{error}</p>}
      {state.success && <p className="text-success w-full text-xs">{state.success}</p>}
    </form>
  );
}
