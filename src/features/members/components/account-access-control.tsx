"use client";

import { useActionState } from "react";
import { changeAccountAccess } from "../account-access";
import { initialActionState } from "@/lib/action-state";

export function AccountAccessControl({
  userId,
  name,
  blocked,
}: {
  userId: string;
  name: string;
  blocked: boolean;
}) {
  const [state, action, pending] = useActionState(
    changeAccountAccess.bind(null, userId, !blocked),
    initialActionState,
  );
  const label = blocked ? "Desbloquear" : "Bloquear";
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (
          !blocked &&
          !window.confirm(`Bloquear o acesso de ${name}? As sessões abertas serão encerradas.`)
        )
          event.preventDefault();
      }}
      className="mt-1 flex flex-wrap items-center gap-x-2 text-xs"
    >
      {blocked && (
        <>
          <span className="font-semibold text-ink">Conta bloqueada</span>
          <span aria-hidden className="text-ink-soft">
            ·
          </span>
        </>
      )}
      <button
        type="submit"
        disabled={pending}
        aria-label={`${label} acesso de ${name}`}
        className="min-h-6 cursor-pointer text-violet underline underline-offset-2 disabled:opacity-50"
      >
        {pending ? "Salvando…" : label}
      </button>
      <span role="status" className={state.error ? "text-ink-soft" : "sr-only"}>
        {state.error ?? state.success}
      </span>
    </form>
  );
}
