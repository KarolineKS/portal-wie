"use client";

import { useActionState, useRef } from "react";
import { inputBaseClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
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
        defaultValue={fieldDefault(state, "amount")}
        type="number"
        required
        placeholder="+10"
        aria-label="Pontos"
        className={`w-20 ${inputBaseClass} font-mono`}
      />
      <input
        name="reason"
        defaultValue={fieldDefault(state, "reason")}
        required
        placeholder="Motivo"
        aria-label="Motivo"
        className={`w-44 ${inputBaseClass}`}
      />
      <SubmitButton variant="secondary" pendingLabel="…">
        Lançar
      </SubmitButton>
      {error && <p className="w-full text-xs text-danger">{error}</p>}
      {state.success && <p className="w-full text-xs text-success">{state.success}</p>}
    </form>
  );
}
