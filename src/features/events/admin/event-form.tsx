"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";

export type EventFormValues = {
  title: string;
  description: string;
  location: string;
  meetingUrl: string;
  date: string;
  startTime: string;
  endTime: string;
  points: number;
  checkinCode: string;
};

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaults?: Partial<EventFormValues>;
  submitLabel: string;
};

export function EventForm({ action, defaults = { points: 10 }, submitLabel }: Props) {
  const [state, formAction] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  const v = (name: keyof EventFormValues) => fieldDefault(state, name, defaults[name]);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <Field
        label="Título"
        name="title"
        defaultValue={v("title")}
        required
        errors={e.title}
        className="sm:col-span-2"
      />
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
        <Field
          label="Data"
          name="date"
          type="date"
          min="2020-01-01"
          max="2100-12-31"
          defaultValue={v("date")}
          required
          errors={e.date}
        />
        <Field
          label="Começa às"
          name="startTime"
          type="time"
          defaultValue={v("startTime")}
          required
          errors={e.startTime}
        />
        <Field
          label="Termina às"
          name="endTime"
          type="time"
          defaultValue={v("endTime")}
          required
          errors={e.endTime}
        />
      </div>
      <Field
        label="Local"
        name="location"
        placeholder="Sala 204, Bloco B · ou Online"
        defaultValue={v("location")}
        errors={e.location}
      />
      <Field
        label="Link da sala online"
        name="meetingUrl"
        type="url"
        placeholder="https://meet.google.com/…"
        defaultValue={v("meetingUrl")}
        errors={e.meetingUrl}
      />
      <Field
        label="Pontos pela presença"
        name="points"
        type="number"
        min={0}
        max={1000}
        defaultValue={v("points")}
        required
        errors={e.points}
      />
      <Field
        label="Código de check-in"
        name="checkinCode"
        placeholder="Deixe vazio para não usar"
        hint="As participantes digitam este código na aula. Dá para gerar um aleatório depois de salvar."
        defaultValue={v("checkinCode")}
        errors={e.checkinCode}
        className="font-mono"
      />
      <Field label="Descrição" name="description" errors={e.description} className="sm:col-span-2">
        <textarea
          id="description"
          name="description"
          rows={6}
          defaultValue={v("description")}
          className={inputClass}
        />
      </Field>
      <div className="sm:col-span-2">
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
