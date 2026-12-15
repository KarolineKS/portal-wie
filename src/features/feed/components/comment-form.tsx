"use client";

import { useActionState, useRef } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { addComment } from "../actions";

export function CommentForm({ postId }: { postId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await addComment(postId, prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);

  return (
    <form ref={formRef} action={action}>
      <div className="flex items-center gap-1 rounded-lg border border-transparent bg-mist pr-1 focus-within:border-line-strong focus-within:bg-white">
        <label htmlFor={`comment-${postId}`} className="sr-only">
          Comentar
        </label>
        <input
          id={`comment-${postId}`}
          name="content"
          defaultValue={fieldDefault(state, "content")}
          required
          maxLength={1000}
          placeholder="Escreva um comentário"
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-ink-faint"
        />
        <SubmitButton variant="ghost" pendingLabel="Enviando…" className="px-2.5 py-1 text-sm">
          Enviar
        </SubmitButton>
      </div>
      {state.fieldErrors?.content && (
        <p className="mt-1 text-xs text-danger">{state.fieldErrors.content[0]}</p>
      )}
    </form>
  );
}
