"use client";

import { Maximize2, Video } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { buttonClass } from "@/components/ui/button";
import { FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { regenerateCheckinCode, setMeetingUrl } from "../admin-actions";

/**
 * O que a organização usa no dia da aula: o link da sala e o código de check-in.
 * Admin e palestrante da aula veem este painel.
 */
export function LivePanel({
  eventId,
  meetingUrl,
  checkinCode,
  checkinWindow,
}: {
  eventId: string;
  meetingUrl: string | null;
  checkinCode: string | null;
  /** Ex.: "Aceito de 18:30 de 10/03 até 21:00 de 11/03". */
  checkinWindow: string;
}) {
  const [state, action] = useActionState(setMeetingUrl.bind(null, eventId), initialActionState);

  return (
    <section
      aria-label="Sala e check-in"
      className="mb-6 grid gap-px overflow-hidden rounded-(--radius-card) border border-line bg-line md:grid-cols-[1fr_20rem]"
    >
      <div className="bg-white p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Video className="size-4 text-ink-faint" aria-hidden /> Link da aula
        </h2>
        <p className="mt-0.5 mb-3 text-xs text-ink-soft">
          Meet, Zoom ou Teams. Aparece como “Entrar na sala” para as participantes.
        </p>
        <form action={action} className="flex flex-wrap gap-2">
          <label htmlFor={`meet-${eventId}`} className="sr-only">
            Link da sala online
          </label>
          <input
            id={`meet-${eventId}`}
            name="meetingUrl"
            type="url"
            defaultValue={fieldDefault(state, "meetingUrl", meetingUrl)}
            placeholder="https://meet.google.com/abc-defg-hij"
            className={`${inputClass} min-w-0 flex-1 basis-64`}
          />
          <SubmitButton variant="secondary" pendingLabel="Salvando…">
            Salvar link
          </SubmitButton>
        </form>
        {state.fieldErrors?.meetingUrl && (
          <p className="mt-1 text-xs text-danger">{state.fieldErrors.meetingUrl[0]}</p>
        )}
        <div className="mt-2">
          <FormMessage state={state.success ? state : undefined} />
        </div>
      </div>

      <div className="bg-white p-5">
        <h2 className="text-sm font-semibold">Código de check-in</h2>
        {checkinCode ? (
          <p className="mt-2 font-mono text-3xl font-semibold tracking-[0.2em]">{checkinCode}</p>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">
            Sem código. Gere um para as participantes marcarem presença sozinhas.
          </p>
        )}
        <p className="mt-1 text-xs text-ink-soft">{checkinWindow}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {checkinCode && (
            <Link
              href={`/codigo/${eventId}`}
              target="_blank"
              className={buttonClass("primary", "px-3 py-1.5 text-sm")}
            >
              <Maximize2 className="size-3.5" aria-hidden /> Projetar
            </Link>
          )}
          <form action={regenerateCheckinCode.bind(null, eventId)}>
            <SubmitButton
              variant="secondary"
              pendingLabel="Gerando…"
              confirm={
                checkinCode ? "Gerar outro código? O atual deixa de funcionar na hora." : undefined
              }
              className="px-3 py-1.5 text-sm"
            >
              {checkinCode ? "Trocar código" : "Gerar código"}
            </SubmitButton>
          </form>
        </div>
      </div>
    </section>
  );
}
