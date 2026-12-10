"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { ALLOWED_EXTENSIONS } from "@/lib/uploads";
import { submitActivity } from "../actions";

type Props = {
  activityId: string;
  accepts: { file: boolean; link: boolean; text: boolean };
  current: { text: string | null; linkUrl: string | null; fileName: string | null } | null;
  maxMb: number;
};

export function SubmissionForm({ activityId, accepts, current, maxMb }: Props) {
  const [state, action] = useActionState(submitActivity.bind(null, activityId), initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      {accepts.file && (
        <Field
          label="Arquivo"
          name="file"
          id="submission-file"
          hint={
            current?.fileName
              ? `Já enviado: ${current.fileName}. Escolha outro só se quiser substituir.`
              : `Até ${maxMb} MB.`
          }
          errors={e.file}
        >
          <input
            id="submission-file"
            name="file"
            type="file"
            accept={ALLOWED_EXTENSIONS.map((x) => `.${x}`).join(",")}
            className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-mist file:px-3 file:py-1 file:text-sm`}
          />
        </Field>
      )}
      {accepts.link && (
        <Field
          label="Link"
          name="linkUrl"
          id="submission-link"
          type="url"
          placeholder="https://github.com/… ou link do Drive"
          defaultValue={fieldDefault(state, "linkUrl", current?.linkUrl)}
          errors={e.linkUrl}
        />
      )}
      {accepts.text && (
        <Field label="Resposta" name="text" id="submission-text" errors={e.text}>
          <textarea
            id="submission-text"
            name="text"
            rows={6}
            maxLength={5000}
            defaultValue={fieldDefault(state, "text", current?.text)}
            placeholder="Escreva sua resposta ou comentários para a organização…"
            className={inputClass}
          />
        </Field>
      )}
      <SubmitButton variant="brand" pendingLabel="Enviando…" className="self-start">
        {current ? "Reenviar entrega" : "Enviar entrega"}
      </SubmitButton>
    </form>
  );
}
