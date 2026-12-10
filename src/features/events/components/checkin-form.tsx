"use client";

import { useActionState } from "react";
import { FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/action-state";
import { checkIn } from "../actions";

export function CheckinForm({ eventId }: { eventId: string }) {
  const [state, action] = useActionState(checkIn.bind(null, eventId), initialActionState);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="code" className="text-sm font-medium">
        Código da aula
      </label>
      <div className="flex gap-2">
        <input
          id="code"
          name="code"
          required
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="Ex.: K7M2QX"
          className={`${inputClass} font-mono tracking-widest uppercase`}
        />
        <SubmitButton pendingLabel="…">Confirmar</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
