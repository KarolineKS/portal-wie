"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/action-state";
import { setEventSpeakers } from "../admin-actions";

export function EventSpeakersForm({
  eventId,
  candidates,
  selected,
}: {
  eventId: string;
  candidates: { id: string; name: string }[];
  selected: string[];
}) {
  const [state, action] = useActionState(setEventSpeakers.bind(null, eventId), initialActionState);
  if (!candidates.length) {
    return (
      <p className="text-sm text-ink-soft">
        Ninguém tem o papel de palestrante ainda. Em <strong>Equipe e participantes</strong>,
        adicione a pessoa à equipe como “Palestrante”.
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3">
      <FormMessage state={state} />
      <ul className="flex flex-col gap-1">
        {candidates.map((c) => (
          <li key={c.id}>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-mist">
              <input
                type="checkbox"
                name="speakerIds"
                value={c.id}
                defaultChecked={selected.includes(c.id)}
                className="size-4 accent-violet"
              />
              <span className="text-sm font-medium">{c.name}</span>
            </label>
          </li>
        ))}
      </ul>
      <SubmitButton variant="secondary" className="self-start">
        Salvar palestrantes
      </SubmitButton>
    </form>
  );
}
