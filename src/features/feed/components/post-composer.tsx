"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { createPost } from "../actions";
import { POST_KINDS } from "../kinds";

export function PostComposer({ hasLinkedin }: { hasLinkedin: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await createPost(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-3">
      <label htmlFor="content" className="sr-only">
        Sua publicação
      </label>
      <textarea
        id="content"
        name="content"
        defaultValue={fieldDefault(state, "content")}
        rows={3}
        required
        maxLength={3000}
        placeholder="Compartilhe um insight, uma vaga, um evento ou chame a galera para trocar LinkedIn…"
        className={inputClass}
      />
      {e.content && <p className="text-xs text-danger">{e.content[0]}</p>}
      <div className="flex flex-wrap items-end gap-3">
        <fieldset className="flex flex-wrap gap-1.5">
          <legend className="sr-only">Tipo</legend>
          {POST_KINDS.map((k, i) => (
            <label
              key={k.value}
              className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs font-medium has-checked:border-violet has-checked:bg-violet has-checked:text-white"
            >
              <input
                type="radio"
                name="kind"
                value={k.value}
                defaultChecked={i === 0}
                className="sr-only"
              />
              {k.label}
            </label>
          ))}
        </fieldset>
        <Field
          label="Link (opcional)"
          name="linkUrl"
          defaultValue={fieldDefault(state, "linkUrl")}
          type="url"
          placeholder="https://…"
          errors={e.linkUrl}
          className="min-w-56 flex-1"
        />
        <SubmitButton pendingLabel="Publicando…">Publicar</SubmitButton>
      </div>
      {!hasLinkedin && (
        <p className="text-xs text-ink-soft">
          Dica: coloque seu LinkedIn no{" "}
          <Link href="/perfil" className="font-semibold text-violet">
            perfil
          </Link>{" "}
          para ele aparecer nas suas publicações.
        </p>
      )}
      <FormMessage state={state.error ? state : undefined} />
    </form>
  );
}
