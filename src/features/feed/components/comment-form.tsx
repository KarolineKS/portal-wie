"use client";

import { useActionState, useRef } from "react";
import { inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, initialActionState } from "@/lib/action-state";
import { addComment } from "../actions";

export function CommentForm({ postId }: { postId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await addComment(postId, prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);

  return (
    <form ref={formRef} action={action} className="flex gap-2">
      <label htmlFor={`comment-${postId}`} className="sr-only">
        Comentar
      </label>
      <input
        id={`comment-${postId}`}
        name="content"
        required
        maxLength={1000}
        placeholder="Comentar…"
        className={`${inputClass} py-1.5`}
      />
      <SubmitButton variant="secondary" pendingLabel="…">
        Enviar
      </SubmitButton>
      {state.fieldErrors?.content && (
        <p className="text-danger text-xs">{state.fieldErrors.content[0]}</p>
      )}
    </form>
  );
}
