"use client";

import { FileUp, Link2, PlayCircle } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Field, FormMessage } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { FileUploader } from "./file-uploader";

type Kind = "file" | "recording" | "link";

const KINDS: { value: Kind; label: string; hint: string; Icon: typeof FileUp }[] = [
  { value: "file", label: "Arquivos", hint: "PDF, slides, vídeo", Icon: FileUp },
  { value: "recording", label: "Gravação", hint: "Meet (Drive), YouTube", Icon: PlayCircle },
  { value: "link", label: "Link", hint: "Pasta do Drive, Docs, GitHub", Icon: Link2 },
];

const PLACEHOLDER: Record<Kind, string> = {
  file: "Ex.: Slides da aula",
  recording: "Ex.: Gravação da aula",
  link: "Ex.: Pasta com os códigos da aula",
};

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  /** Evento do material; null para documento geral. Usado no envio de arquivos. */
  eventId: string | null;
  maxMb: number;
  videoMaxMb: number;
  /** Tipos oferecidos. Documentos gerais não têm gravação. */
  kinds?: Kind[];
};

export function MaterialForm({
  action,
  eventId,
  maxMb,
  videoMaxMb,
  kinds = ["file", "recording", "link"],
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<Kind>(kinds[0]);
  const [state, formAction] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await action(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  const picker = (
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
  );

  if (kind === "file") {
    return (
      <div className="flex flex-col gap-4">
        {picker}
        <FileUploader eventId={eventId} maxMb={maxMb} videoMaxMb={videoMaxMb} />
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <FormMessage state={state} />
      {picker}
      <Field
        label="Título"
        name="title"
        id="material-title"
        defaultValue={fieldDefault(state, "title")}
        required
        placeholder={PLACEHOLDER[kind]}
        errors={e.title}
      />
      {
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
              ? "Também aceita YouTube e Vimeo. Se o vídeo está no seu computador, use “Arquivos”."
              : "Pastas do Drive, Apresentações, Docs e Planilhas do Google aparecem abertas na página da aula. Deixe como “qualquer pessoa com o link”."
          }
          errors={e.url}
        />
      }
      {kind === "recording" && <MeetHelp />}
      <SubmitButton pendingLabel="Enviando…" className="self-start">
        {kind === "recording" ? "Adicionar gravação" : "Adicionar material"}
      </SubmitButton>
    </form>
  );
}

/** Passo a passo para publicar a gravação do Meet, que fica no Drive de quem gravou. */
function MeetHelp() {
  return (
    <details className="group rounded-xl border border-violet/20 bg-violet/5 p-4 text-sm" open>
      <summary className="cursor-pointer list-none font-semibold text-violet">
        Como pegar a gravação do Google Meet
      </summary>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-ink">
        <li>
          Depois da reunião, a gravação aparece no Google Drive de quem gravou, na pasta{" "}
          <strong>Meet Recordings</strong>. Pode levar alguns minutos para processar.
        </li>
        <li>
          Clique no vídeo com o botão direito e escolha <strong>Compartilhar</strong>.
        </li>
        <li>
          Em “Acesso geral”, troque para <strong>Qualquer pessoa com o link</strong>, como{" "}
          <strong>Leitor</strong>. Sem isso, as participantes de fora da organização não conseguem
          assistir.
        </li>
        <li>
          Clique em <strong>Copiar link</strong> e cole aqui. O vídeo vai tocar direto na página da
          aula.
        </li>
      </ol>
    </details>
  );
}
