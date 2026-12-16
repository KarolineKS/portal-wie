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
  /** Nome do fuso em que os horários são digitados, ex.: "Horário Padrão do Acre". */
  zoneName: string;
  /** Palestrante não define pontos nem código; isso é da organização. */
  organizer?: boolean;
};

export function EventForm({
  action,
  defaults = { points: 10 },
  submitLabel,
  zoneName,
  organizer = true,
}: Props) {
  const [state, formAction] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  const v = (name: keyof EventFormValues) => fieldDefault(state, name, defaults[name]);

  return (
    <form action={formAction} className="space-y-8">
      <FormMessage state={state} />

      <Section title="Sobre o evento">
        <Field label="Título" name="title" defaultValue={v("title")} required errors={e.title} />
        <Field
          label="Descrição"
          name="description"
          hint="Aparece na página da aula. Conte o que vai ser visto e o que levar."
          errors={e.description}
        >
          <textarea
            id="description"
            name="description"
            rows={4}
            defaultValue={v("description")}
            aria-describedby="description-hint"
            className={inputClass}
          />
        </Field>
      </Section>

      <Section
        title="Quando e onde"
        note={`Horários no seu fuso (${zoneName}). Cada participante vê no fuso dela.`}
      >
        <div className="grid gap-4 sm:grid-cols-3">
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
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Local"
            name="location"
            placeholder="Sala 204, Bloco B, ou Online"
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
        </div>
      </Section>

      {organizer && (
        <Section title="Presença e pontos">
          <div className="grid gap-4 sm:grid-cols-2">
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
              placeholder="Opcional"
              hint="As participantes digitam na aula. Dá para gerar um aleatório depois de salvar."
              defaultValue={v("checkinCode")}
              errors={e.checkinCode}
              autoCapitalize="characters"
            />
          </div>
        </Section>
      )}

      <div className="border-t border-line pt-5">
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1 text-sm font-semibold text-ink">{title}</legend>
      {children}
      {note && <p className="text-xs text-ink-soft">{note}</p>}
    </fieldset>
  );
}
