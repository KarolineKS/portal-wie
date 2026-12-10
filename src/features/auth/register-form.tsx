"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormMessage } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { register } from "./actions";

export function RegisterForm() {
  const [state, action] = useActionState(register, initialActionState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <Field
        label="Nome"
        name="name"
        defaultValue={fieldDefault(state, "name")}
        autoComplete="name"
        required
        errors={state.fieldErrors?.name}
      />
      <Field
        label="E-mail"
        name="email"
        defaultValue={fieldDefault(state, "email")}
        type="email"
        autoComplete="email"
        required
        errors={state.fieldErrors?.email}
      />
      <Field
        label="Curso"
        name="course"
        defaultValue={fieldDefault(state, "course")}
        placeholder="Ex.: Engenharia de Computação"
        errors={state.fieldErrors?.course}
      />
      <Field
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="Pelo menos 8 caracteres."
        required
        minLength={8}
        errors={state.fieldErrors?.password}
      />
      <SubmitButton variant="brand" pendingLabel="Criando conta…" className="mt-2 w-full py-3">
        Criar conta
      </SubmitButton>
      <p className="text-center text-sm text-ink-soft">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-semibold text-violet hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
