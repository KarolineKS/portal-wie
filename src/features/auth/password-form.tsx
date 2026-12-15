"use client";

import { useActionState, useRef } from "react";
import { FormMessage } from "@/components/ui/form";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { type ActionState, initialActionState } from "@/lib/action-state";
import { changePassword } from "./actions";

export function PasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await changePassword(prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-3">
      <PasswordField
        label="Senha atual"
        name="current"
        autoComplete="current-password"
        required
        errors={e.current}
      />
      <PasswordField
        label="Nova senha"
        name="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="Pelo menos 8 caracteres."
        errors={e.password}
      />
      <PasswordField
        label="Repita a nova senha"
        name="confirm"
        autoComplete="new-password"
        required
        errors={e.confirm}
      />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
        <SubmitButton pendingLabel="Trocando…">Trocar senha</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
