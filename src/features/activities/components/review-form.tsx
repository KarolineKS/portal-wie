"use client";

import { CheckCircle2, RotateCcw } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/ui/button";
import { FormMessage, inputClass } from "@/components/ui/form";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { reviewSubmission } from "../admin-actions";

function DecisionButton({
  value,
  variant,
  children,
}: {
  value: "approve" | "changes";
  variant: "primary" | "secondary";
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="decision"
      value={value}
      disabled={pending}
      className={buttonClass(variant)}
    >
      {children}
    </button>
  );
}

export function ReviewForm({
  submissionId,
  feedback,
}: {
  submissionId: string;
  feedback: string | null;
}) {
  const [state, action] = useActionState(
    reviewSubmission.bind(null, submissionId),
    initialActionState,
  );
  const id = `feedback-${submissionId}`;
  return (
    <form action={action} className="flex flex-col gap-2">
      {feedback && (
        <p className="rounded-xl bg-mist p-3 text-xs text-ink-soft">
          <span className="font-semibold">Último comentário:</span> {feedback}
        </p>
      )}
      <label htmlFor={id} className="text-sm font-medium">
        Comentário para a participante
      </label>
      <textarea
        id={id}
        name="feedback"
        rows={2}
        maxLength={2000}
        defaultValue={fieldDefault(state, "feedback")}
        placeholder="Opcional ao aprovar, obrigatório para pedir ajustes"
        className={inputClass}
      />
      {state.fieldErrors?.feedback && (
        <p className="text-xs text-danger">{state.fieldErrors.feedback[0]}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <DecisionButton value="approve" variant="primary">
          <CheckCircle2 className="size-4" aria-hidden /> Aprovar
        </DecisionButton>
        <DecisionButton value="changes" variant="secondary">
          <RotateCcw className="size-4" aria-hidden /> Pedir ajustes
        </DecisionButton>
      </div>
      {!state.fieldErrors && <FormMessage state={state} />}
    </form>
  );
}
