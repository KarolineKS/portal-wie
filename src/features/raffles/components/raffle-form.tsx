"use client";

import { useActionState, useRef } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { createRaffle } from "../admin-actions";

export function RaffleForm({ events }: { events: { id: string; title: string }[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await createRaffle(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <Field
        label="Título"
        name="title"
        defaultValue={fieldDefault(state, "title")}
        required
        placeholder="Sorteio de fim de semestre"
        errors={e.title}
      />
      <Field
        label="Prêmio"
        name="prize"
        defaultValue={fieldDefault(state, "prize")}
        required
        placeholder="Kit de livros de engenharia"
        errors={e.prize}
      />
      <Field label="Descrição" name="description" errors={e.description}>
        <textarea
          id="description"
          name="description"
          defaultValue={fieldDefault(state, "description")}
          rows={3}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Ganhadoras"
          name="winnersCount"
          type="number"
          min={1}
          max={50}
          defaultValue={fieldDefault(state, "winnersCount", 1)}
          required
          errors={e.winnersCount}
        />
        <Field
          label="Pontos mínimos"
          name="minPoints"
          type="number"
          min={0}
          defaultValue={fieldDefault(state, "minPoints", 0)}
          errors={e.minPoints}
        />
      </div>
      <Field label="Só quem esteve no evento (opcional)" name="eventId" errors={e.eventId}>
        <select
          id="eventId"
          name="eventId"
          key={fieldDefault(state, "eventId") ?? ""}
          defaultValue={fieldDefault(state, "eventId", "")}
          className={inputClass}
        >
          <option value="">Qualquer participante</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>
      </Field>
      <SubmitButton className="self-start">Criar sorteio</SubmitButton>
    </form>
  );
}
