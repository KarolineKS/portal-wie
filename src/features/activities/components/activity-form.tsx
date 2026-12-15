"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";

export type ActivityFormValues = {
  title: string;
  instructions: string;
  eventId: string;
  dueDate: string;
  dueTime: string;
  points: number;
  acceptsFile: boolean;
  acceptsLink: boolean;
  acceptsText: boolean;
};

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  events: { id: string; title: string }[];
  defaults?: Partial<ActivityFormValues>;
  submitLabel: string;
  /** Nome do fuso em que o prazo é digitado. */
  zoneName: string;
};

const TYPES = [
  { name: "acceptsFile", label: "Arquivo", hint: "PDF, código, planilha…" },
  { name: "acceptsLink", label: "Link", hint: "GitHub, Drive, Figma…" },
  { name: "acceptsText", label: "Texto", hint: "Resposta escrita" },
] as const;

export function ActivityForm({ action, events, defaults = {}, submitLabel, zoneName }: Props) {
  const [state, formAction] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  const v = (name: keyof ActivityFormValues) =>
    fieldDefault(state, name, defaults[name] as string | number | undefined);
  // Depois de um envio com erro, o valor enviado manda; senão, o padrão (tudo marcado num novo).
  const checked = (name: (typeof TYPES)[number]["name"]) =>
    state.values ? state.values[name] === "on" : (defaults[name] ?? true);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <Field
        label="Título"
        name="title"
        defaultValue={v("title")}
        placeholder="Ex.: Criar seu primeiro repositório no GitHub"
        required
        errors={e.title}
        className="sm:col-span-2"
      />
      <Field
        label="Instruções"
        name="instructions"
        errors={e.instructions}
        className="sm:col-span-2"
      >
        <textarea
          id="instructions"
          name="instructions"
          rows={6}
          defaultValue={v("instructions")}
          placeholder="O que fazer, como entregar, critérios…"
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
        <Field
          label="Prazo"
          name="dueDate"
          type="date"
          min="2020-01-01"
          max="2100-12-31"
          defaultValue={v("dueDate")}
          hint="Deixe vazio para sem prazo."
          errors={e.dueDate}
        />
        <Field
          label="Até às"
          name="dueTime"
          type="time"
          defaultValue={v("dueTime") ?? "23:59"}
          hint={zoneName}
          errors={e.dueTime}
        />
        <Field
          label="Pontos ao aprovar"
          name="points"
          type="number"
          min={0}
          max={1000}
          defaultValue={v("points") ?? "10"}
          required
          errors={e.points}
        />
      </div>
      <Field
        label="Aula relacionada (opcional)"
        name="eventId"
        errors={e.eventId}
        className="sm:col-span-2"
      >
        <Select
          id="eventId"
          name="eventId"
          key={v("eventId") ?? ""}
          defaultValue={v("eventId") ?? ""}
          options={[
            { value: "", label: "Nenhuma" },
            ...events.map((ev) => ({ value: ev.id, label: ev.title })),
          ]}
        />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">Como as participantes entregam?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {TYPES.map((t) => (
            <label
              key={t.name}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white p-3 has-checked:border-violet has-checked:bg-violet/5"
            >
              <input
                type="checkbox"
                name={t.name}
                defaultChecked={checked(t.name)}
                key={`${t.name}-${String(checked(t.name))}`}
                className="size-4 accent-violet"
              />
              <span>
                <span className="block text-sm font-semibold">{t.label}</span>
                <span className="block text-xs text-ink-soft">{t.hint}</span>
              </span>
            </label>
          ))}
        </div>
        {e.acceptsFile && <p className="mt-1 text-xs text-danger">{e.acceptsFile[0]}</p>}
      </fieldset>
      <div className="sm:col-span-2">
        <SubmitButton variant="brand">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
