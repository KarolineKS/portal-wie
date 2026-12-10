"use client";

import { useActionState, useRef } from "react";
import { FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, fieldDefault, initialActionState } from "@/lib/action-state";
import { answerQuestion, askQuestion } from "../question-actions";

export function AskForm({ eventId }: { eventId: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const r = await askQuestion(eventId, prev, fd);
    if (r.success) ref.current?.reset();
    return r;
  }, initialActionState);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-2">
      <label htmlFor="question" className="text-sm font-medium">
        Pergunte para a palestrante
      </label>
      <textarea
        id="question"
        name="content"
        rows={2}
        maxLength={1000}
        required
        defaultValue={fieldDefault(state, "content")}
        placeholder="O que você quer saber sobre o tema?"
        className={inputClass}
      />
      {state.fieldErrors?.content && (
        <p className="text-xs text-danger">{state.fieldErrors.content[0]}</p>
      )}
      <div className="flex items-center gap-3">
        <SubmitButton pendingLabel="Enviando…">Enviar pergunta</SubmitButton>
        {state.success && <p className="text-sm text-success">{state.success}</p>}
      </div>
    </form>
  );
}

export function AnswerForm({
  questionId,
  current,
}: {
  questionId: string;
  current: string | null;
}) {
  const [state, action] = useActionState(answerQuestion.bind(null, questionId), initialActionState);
  const id = `answer-${questionId}`;
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        Resposta
      </label>
      <textarea
        id={id}
        name="answer"
        rows={2}
        maxLength={3000}
        defaultValue={fieldDefault(state, "answer", current)}
        placeholder="Escreva sua resposta…"
        className={inputClass}
      />
      {state.fieldErrors?.answer && (
        <p className="text-xs text-danger">{state.fieldErrors.answer[0]}</p>
      )}
      <div className="flex items-center gap-3">
        <SubmitButton variant="secondary" pendingLabel="Publicando…">
          {current ? "Atualizar resposta" : "Responder"}
        </SubmitButton>
        {!state.fieldErrors && <FormMessage state={state.error ? state : undefined} />}
      </div>
    </form>
  );
}
