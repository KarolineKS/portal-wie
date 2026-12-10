"use client";

import { FileUp, Link2, PlayCircle } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { ALLOWED_EXTENSIONS } from "@/lib/uploads";

type Kind = "file" | "recording" | "link";

const KINDS: { value: Kind; label: string; hint: string; Icon: typeof FileUp }[] = [
  { value: "file", label: "Arquivo", hint: "Slides, PDF, planilha", Icon: FileUp },
  { value: "recording", label: "Gravação", hint: "YouTube, Drive, Vimeo", Icon: PlayCircle },
  { value: "link", label: "Link", hint: "Slides online, repositório", Icon: Link2 },
];

const PLACEHOLDER: Record<Kind, string> = {
  file: "Ex.: Slides da aula",
  recording: "Ex.: Gravação da aula",
  link: "Ex.: Repositório do exercício",
};

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  maxMb: number;
  /** Tipos oferecidos. Documentos gerais não têm gravação. */
  kinds?: Kind[];
};

export function MaterialForm({ action, maxMb, kinds = ["file", "recording", "link"] }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<Kind>(kinds[0]);
  const [state, formAction] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await action(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">O que você quer adicionar?</legend>
        <div className={cn("grid gap-2", kinds.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {KINDS.filter((k) => kinds.includes(k.value)).map(({ value, label, hint, Icon }) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white p-3 transition has-checked:border-violet has-checked:bg-violet/5 has-checked:ring-2 has-checked:ring-violet/20"
            >
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="sr-only"
              />
              <Icon className="size-5 shrink-0 text-violet" aria-hidden />
              <span>
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-ink-soft">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field
        label="Título"
        name="title"
        id="material-title"
        defaultValue={fieldDefault(state, "title")}
        required
        placeholder={PLACEHOLDER[kind]}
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
          label={kind === "recording" ? "Link da gravação" : "Link"}
          name="url"
          id="material-url"
          type="url"
          required
          defaultValue={fieldDefault(state, "url")}
          placeholder={kind === "recording" ? "https://www.youtube.com/watch?v=…" : "https://…"}
          hint={
            kind === "recording"
              ? "Links do YouTube, Google Drive e Vimeo tocam direto na página da aula. No Drive, deixe o vídeo como “qualquer pessoa com o link”."
              : undefined
          }
          errors={e.url}
        />
      )}
      <SubmitButton pendingLabel="Enviando…" className="self-start">
        {kind === "recording" ? "Adicionar gravação" : "Adicionar material"}
      </SubmitButton>
    </form>
  );
}
