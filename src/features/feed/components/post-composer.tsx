"use client";

import { Link2 } from "lucide-react";
import Link from "next/link";
import { useActionState, useRef } from "react";
import { FormMessage } from "@/components/ui/form";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { createPost } from "../actions";
import { POST_KINDS } from "../kinds";

/** Caixa de escrever do feed: texto, tipo e um link opcional. */
export function PostComposer({
  avatar,
  hasLinkedin,
}: {
  avatar: React.ReactNode;
  hasLinkedin: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await createPost(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};
  const kind = fieldDefault(state, "kind") || POST_KINDS[0]!.value;

  return (
    <form ref={formRef} action={action} className="px-5 py-4">
      <div className="flex gap-3">
        {avatar}
        <div className="min-w-0 flex-1">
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
            placeholder="Compartilhe um insight, uma vaga ou uma dúvida da aula"
            className="block w-full resize-none bg-transparent py-2 leading-relaxed outline-none placeholder:text-ink-faint"
          />
          {e.content && <p className="text-xs text-danger">{e.content[0]}</p>}

          <div className="mt-1 flex items-center gap-2 rounded-lg border border-line px-2.5 focus-within:border-line-strong">
            <Link2 className="size-4 shrink-0 text-ink-faint" aria-hidden />
            <label htmlFor="linkUrl" className="sr-only">
              Link (opcional)
            </label>
            <input
              id="linkUrl"
              name="linkUrl"
              type="url"
              defaultValue={fieldDefault(state, "linkUrl")}
              placeholder="Link (opcional)"
              className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-ink-faint"
            />
          </div>
          {e.linkUrl && <p className="mt-1 text-xs text-danger">{e.linkUrl[0]}</p>}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex max-w-full items-center gap-2 text-sm text-ink-soft">
              <span id="kind-label">Tipo</span>
              <Select
                name="kind"
                aria-labelledby="kind-label"
                defaultValue={kind}
                className="w-48 min-w-0"
                options={POST_KINDS.map((k) => ({ value: k.value, label: k.label }))}
              />
            </div>
            <SubmitButton pendingLabel="Publicando…">Publicar</SubmitButton>
          </div>

          {!hasLinkedin && (
            <p className="mt-3 text-xs text-ink-soft">
              Coloque seu LinkedIn no{" "}
              <Link href="/perfil" className="font-medium text-violet hover:underline">
                perfil
              </Link>{" "}
              para as outras participantes te encontrarem.
            </p>
          )}
          <FormMessage state={state.error ? state : undefined} />
        </div>
      </div>
    </form>
  );
}
