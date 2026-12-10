"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, initialActionState } from "@/lib/action-state";

export type EventFormValues = {
  title: string;
  description: string;
  location: string;
  meetingUrl: string;
  startsAt: string;
  endsAt: string;
  points: number;
  checkinCode: string;
};

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaults?: Partial<EventFormValues>;
  submitLabel: string;
};

export function EventForm({ action, defaults = {}, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <Field
        label="Título"
        name="title"
        defaultValue={defaults.title}
        required
        errors={e.title}
        className="sm:col-span-2"
      />
      <Field
        label="Início"
        name="startsAt"
        type="datetime-local"
        defaultValue={defaults.startsAt}
        required
        errors={e.startsAt}
      />
      <Field
        label="Fim"
        name="endsAt"
        type="datetime-local"
        defaultValue={defaults.endsAt}
        required
        errors={e.endsAt}
      />
      <Field
        label="Local"
        name="location"
        placeholder="Sala 204, Bloco B · ou Online"
        defaultValue={defaults.location}
        errors={e.location}
      />
      <Field
        label="Link da sala online"
        name="meetingUrl"
        type="url"
        placeholder="https://meet.google.com/…"
        defaultValue={defaults.meetingUrl}
        errors={e.meetingUrl}
      />
      <Field
        label="Pontos pela presença"
        name="points"
        type="number"
        min={0}
        max={1000}
        defaultValue={defaults.points ?? 10}
        required
        errors={e.points}
      />
      <Field
        label="Código de check-in"
        name="checkinCode"
        placeholder="Deixe vazio para não usar"
        hint="As participantes digitam este código na aula. Dá para gerar um aleatório depois de salvar."
        defaultValue={defaults.checkinCode}
        errors={e.checkinCode}
        className="font-mono"
      />
      <Field label="Descrição" name="description" errors={e.description} className="sm:col-span-2">
        <textarea
          id="description"
          name="description"
          rows={6}
          defaultValue={defaults.description}
          className={inputClass}
        />
      </Field>
      <div className="sm:col-span-2">
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
