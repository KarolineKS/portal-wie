"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Field, FormMessage } from "@/components/ui/form";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { login } from "./actions";

export function LoginForm() {
  const [state, action] = useActionState(login, initialActionState);
  const next = useSearchParams().get("next") ?? "";

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field
        label="E-mail"
        name="email"
        defaultValue={fieldDefault(state, "email")}
        type="email"
        autoComplete="email"
        required
        errors={state.fieldErrors?.email}
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="current-password"
        required
        errors={state.fieldErrors?.password}
      />
      <SubmitButton variant="brand" pendingLabel="Entrando…" className="mt-2 min-h-12 w-full">
        Entrar
      </SubmitButton>
      <p className="text-center text-sm text-ink-soft">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-semibold text-violet hover:underline">
          Criar conta
        </Link>
      </p>
    </form>
  );
}
