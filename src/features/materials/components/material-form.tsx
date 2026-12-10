"use client";

import { useActionState, useRef, useState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { ALLOWED_EXTENSIONS } from "@/lib/uploads";

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  maxMb: number;
};

export function MaterialForm({ action, maxMb }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<"file" | "link">("file");
  const [state, formAction] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await action(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <fieldset className="flex gap-2">
        <legend className="mb-1.5 text-sm font-medium">Tipo</legend>
        {(["file", "link"] as const).map((k) => (
          <label
            key={k}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm has-checked:border-iris has-checked:bg-iris/10"
          >
            <input
              type="radio"
              name="kind"
              value={k}
              checked={kind === k}
              onChange={() => setKind(k)}
              className="accent-iris"
            />
            {k === "file" ? "Arquivo" : "Link (gravação, slides online…)"}
          </label>
        ))}
      </fieldset>
      <Field
        label="Título"
        name="title"
        defaultValue={fieldDefault(state, "title")}
        id="material-title"
        required
        placeholder="Ex.: Slides da aula"
        errors={e.title}
      />
      {kind === "file" ? (
        <Field
          label="Arquivo"
          name="file"
          id="material-file"
          hint={`Até ${maxMb} MB. Aceita ${ALLOWED_EXTENSIONS.join(", ")}.`}
          errors={e.file}
        >
          <input
            id="material-file"
            name="file"
            type="file"
            required
            accept={ALLOWED_EXTENSIONS.map((x) => `.${x}`).join(",")}
            className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-mist file:px-3 file:py-1 file:text-sm`}
          />
        </Field>
      ) : (
        <Field
          label="Link"
          name="url"
          defaultValue={fieldDefault(state, "url")}
          id="material-url"
          type="url"
          required
          placeholder="https://…"
          errors={e.url}
        />
      )}
      <SubmitButton pendingLabel="Enviando…" className="self-start">
        Adicionar material
      </SubmitButton>
    </form>
  );
}
