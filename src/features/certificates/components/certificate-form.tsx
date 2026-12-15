"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";

export type CertificateFormValues = {
  title: string;
  description: string;
  workloadHours: number;
  minAttendances: number;
  signerName: string;
  signerRole: string;
  eventIds: string[];
};

const DEFAULTS: CertificateFormValues = {
  title: "WIE Vision Academy",
  description:
    "participou do Treinamento Prático em Visão Computacional e Processamento Digital de Imagens, promovido pelo IEEE Women in Engineering",
  workloadHours: 20,
  minAttendances: 1,
  signerName: "",
  signerRole: "Coordenação · IEEE Women in Engineering",
  eventIds: [],
};

export function CertificateForm({
  action,
  events,
  defaults = DEFAULTS,
  submitLabel,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  /** `dateLabel` já vem formatado no fuso de quem está cadastrando. */
  events: { id: string; title: string; dateLabel: string }[];
  defaults?: CertificateFormValues;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  const v = (k: Exclude<keyof CertificateFormValues, "eventIds">) =>
    fieldDefault(state, k, defaults[k]);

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
      <Field
        label="Texto do certificado"
        name="description"
        hint="Vem logo depois do nome: “Ada Lovelace participou do…”. A carga horária e as presenças são acrescentadas no fim."
        errors={e.description}
        className="sm:col-span-2"
      >
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={400}
          defaultValue={v("description")}
          className={inputClass}
        />
      </Field>
      <Field
        label="Carga horária (horas)"
        name="workloadHours"
        type="number"
        min={1}
        defaultValue={v("workloadHours")}
        required
        errors={e.workloadHours}
      />
      <Field
        label="Presenças exigidas"
        name="minAttendances"
        type="number"
        min={0}
        defaultValue={v("minAttendances")}
        hint="Quantas das aulas marcadas abaixo a participante precisa ter."
        required
        errors={e.minAttendances}
      />
      <Field
        label="Quem assina"
        name="signerName"
        placeholder="Nome da coordenadora"
        defaultValue={v("signerName")}
        required
        errors={e.signerName}
      />
      <Field
        label="Cargo de quem assina"
        name="signerRole"
        defaultValue={v("signerRole")}
        required
        errors={e.signerRole}
      />
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">Aulas que contam presença</legend>
        {events.length === 0 ? (
          <p className="text-sm text-ink-soft">Cadastre as aulas antes de criar o certificado.</p>
        ) : (
          <ul className="grid max-h-72 gap-1 overflow-y-auto rounded-xl border border-line p-2 sm:grid-cols-2">
            {events.map((ev) => (
              <li key={ev.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-mist">
                  <input
                    type="checkbox"
                    name="eventIds"
                    value={ev.id}
                    defaultChecked={
                      defaults.eventIds.length ? defaults.eventIds.includes(ev.id) : true
                    }
                    className="size-4 accent-violet"
                  />
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-medium">{ev.title}</span>
                    <span className="text-xs text-ink-soft">{ev.dateLabel}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>
      <div className="sm:col-span-2">
        <SubmitButton variant="brand">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
