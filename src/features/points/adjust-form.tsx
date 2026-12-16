"use client";

import { useActionState, useRef } from "react";
import { Field, FormMessage } from "@/components/ui/form";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { adjustPoints } from "./actions";

/** Lançamento manual de pontos: escolhe a participante, o valor e o motivo. */
export function AdjustPointsForm({ members }: { members: { id: string; name: string }[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await adjustPoints(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <Field label="Participante" name="userId" errors={e.userId}>
        <Select
          id="userId"
          name="userId"
          required
          key={fieldDefault(state, "userId") ?? ""}
          defaultValue={fieldDefault(state, "userId") ?? ""}
          placeholder="Escolha a participante"
          invalid={!!e.userId}
          options={members.map((m) => ({ value: m.id, label: m.name }))}
        />
      </Field>
      <div className="grid grid-cols-[6rem_1fr] gap-3">
        <Field
          label="Pontos"
          name="amount"
          type="number"
          required
          placeholder="10"
          defaultValue={fieldDefault(state, "amount")}
          errors={e.amount}
        />
        <Field
          label="Motivo"
          name="reason"
          required
          placeholder="Ajudou na monitoria"
          defaultValue={fieldDefault(state, "reason")}
          errors={e.reason}
        />
      </div>
      <p className="text-xs text-ink-soft">Use um valor negativo para corrigir um lançamento.</p>
      <SubmitButton pendingLabel="Lançando…">Lançar pontos</SubmitButton>
      <FormMessage state={state.success || state.error ? state : undefined} />
    </form>
  );
}
